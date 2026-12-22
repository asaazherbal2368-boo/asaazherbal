"use server";
import crypto from "node:crypto";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/ratelimit";
import { IMAGE_TYPES, MAX_IMAGES, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, REVIEW_BUCKET, VIDEO_TYPES } from "@/lib/review-media";

const Files = z
  .array(z.object({ type: z.string().max(40), size: z.number().int().positive() }))
  .max(MAX_IMAGES + 1)
  .refine((l) => l.every((f) => (IMAGE_TYPES[f.type] && f.size <= MAX_IMAGE_BYTES) || (VIDEO_TYPES[f.type] && f.size <= MAX_VIDEO_BYTES)))
  .refine((l) => l.filter((f) => IMAGE_TYPES[f.type]).length <= MAX_IMAGES && l.filter((f) => VIDEO_TYPES[f.type]).length <= 1);

/** Only logged-in buyers can review. The admin manages reviews and does not write them. */
async function buyer() {
  if (!isSupabaseConfigured()) return null;
  const { user, profile } = await getSession();
  return user && profile?.role === "customer" ? user : null;
}

/** Step 1: checks the files and returns one-time upload links, so videos go straight to storage. */
export async function prepareReviewUpload(files) {
  const user = await buyer();
  if (!user) return { ok: false, error: "login" };
  const parsed = Files.safeParse(files);
  if (!parsed.success) return { ok: false, error: "media" };
  if (!(await rateLimit("review-upload", 6, 10 * 60_000))) return { ok: false, error: "tooMany" };
  const db = createAdminClient();

  // Clear files from an earlier attempt that never became a review.
  const { data: mine, error } = await db.from("reviews").select("images, video").eq("user_id", user.id);
  if (error) return { ok: false, error: "error" };
  const used = new Set(mine.flatMap((r) => [...r.images, r.video]));
  const { data: stored } = await db.storage.from(REVIEW_BUCKET).list(user.id, { limit: 100 });
  const old = (stored || []).map((f) => `${user.id}/${f.name}`).filter((p) => !used.has(p));
  if (old.length) await db.storage.from(REVIEW_BUCKET).remove(old);

  const uploads = [];
  for (const f of parsed.data) {
    const path = `${user.id}/${crypto.randomUUID()}.${IMAGE_TYPES[f.type] || VIDEO_TYPES[f.type]}`;
    const { data, error: e } = await db.storage.from(REVIEW_BUCKET).createSignedUploadUrl(path);
    if (e) return { ok: false, error: "error" };
    uploads.push({ path, token: data.token });
  }
  return { ok: true, uploads };
}

const Review = z.object({
  productId: z.string().uuid(),
  slug: z.string().regex(/^[a-z0-9-]{2,80}$/),
  name: z.string().trim().min(2).max(60),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(3).max(1000),
  paths: z.array(z.string().max(120)).max(MAX_IMAGES + 1),
});

/** Step 2: saves the review once its files are uploaded. */
export async function addReview(input) {
  const user = await buyer();
  if (!user) return { ok: false, error: "login" };
  const parsed = Review.safeParse(input);
  if (!parsed.success) return { ok: false, error: "error" };
  if (!(await rateLimit("review", 6, 10 * 60_000))) return { ok: false, error: "tooMany" };
  const d = parsed.data;
  const db = createAdminClient();

  const images = [];
  let video = null;
  if (d.paths.length) {
    // Trust what is really in this buyer's own folder, not what the browser says.
    const { data: stored } = await db.storage.from(REVIEW_BUCKET).list(user.id, { limit: 100 });
    const byPath = new Map((stored || []).map((f) => [`${user.id}/${f.name}`, f.metadata]));
    for (const p of new Set(d.paths)) {
      const meta = byPath.get(p);
      if (IMAGE_TYPES[meta?.mimetype] && meta.size <= MAX_IMAGE_BYTES) images.push(p);
      else if (VIDEO_TYPES[meta?.mimetype] && !video) video = p;
      else return { ok: false, error: "media" };
    }
    if (images.length > MAX_IMAGES) return { ok: false, error: "media" };
  }

  const { error } = await db.from("reviews").insert({ product_id: d.productId, user_id: user.id, name: d.name, rating: d.rating, comment: d.comment, images, video });
  if (error) {
    if (d.paths.length) await db.storage.from(REVIEW_BUCKET).remove([...images, video].filter(Boolean));
    if (error.code === "23505") return { ok: false, error: "already" };
    if (/media limit/.test(error.message)) return { ok: false, error: "media" };
    console.error("addReview", error.message);
    return { ok: false, error: "error" };
  }
  revalidatePath(`/products/${d.slug}`);
  revalidatePath("/");
  revalidatePath("/admin/reviews");
  return { ok: true };
}
