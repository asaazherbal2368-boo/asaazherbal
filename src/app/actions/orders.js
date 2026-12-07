"use server";
import crypto from "node:crypto";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { createAdminClient, createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/ratelimit";

const UUID = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
const MAX_RECEIPT = 5 * 1024 * 1024;

/** Latest catalogue data for the items in a cart (public fields only). */
export async function refreshCart(ids) {
  const list = z.array(UUID).max(20).safeParse(ids);
  if (!list.success || !list.data.length || !isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("id, slug, name, price, images, sold_out, options")
    .in("id", list.data)
    .eq("is_published", true);
  return data || [];
}

const ItemSchema = z.object({ product_id: UUID, option: z.string().trim().max(60).nullable().optional(), quantity: z.number().int().min(1).max(20) });
const OrderSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    phone: z.string().trim().regex(/^[+\d][\d\s-]{6,29}$/),
    zone: z.enum(["pickup", "local", "other"]),
    address: z.string().trim().max(400).optional().default(""),
    city: z.string().trim().max(80).optional().default(""),
    notes: z.string().trim().max(500).optional().default(""),
    payment_method: z.enum(["cod", "transfer"]),
    items: z.array(ItemSchema).min(1).max(20),
    website: z.string().max(0).optional(), // honeypot: bots fill it, people never see it
  })
  .refine((d) => d.zone === "pickup" || (d.address.length >= 5 && d.city.length >= 2), { path: ["address"] });

/** Detect the real image type from the first bytes, not from the file name. */
function imageType(buf) {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", mime: "image/png" };
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return { ext: "webp", mime: "image/webp" };
  return null;
}

export async function placeOrder(_prev, formData) {
  if (!isSupabaseConfigured()) return { ok: false, error: "not_ready" };
  let items;
  try {
    items = JSON.parse(String(formData.get("items") || "[]"));
  } catch {
    return { ok: false, error: "invalid" };
  }
  const parsed = OrderSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    zone: formData.get("zone"),
    address: formData.get("address") || "",
    city: formData.get("city") || "",
    notes: formData.get("notes") || "",
    payment_method: formData.get("payment_method"),
    items,
    website: formData.get("website") || "",
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues.some((i) => i.path[0] === "items") ? "empty" : "invalid" };
  if (!(await rateLimit("order", 5, 10 * 60_000))) return { ok: false, error: "too_many" };

  const d = parsed.data;
  const db = createAdminClient();
  let proofPath = null;

  if (d.payment_method === "transfer") {
    const file = formData.get("receipt");
    if (!file || typeof file === "string" || !file.size) return { ok: false, error: "receipt" };
    if (file.size > MAX_RECEIPT) return { ok: false, error: "receipt" };
    const buf = Buffer.from(await file.arrayBuffer());
    const type = imageType(buf);
    if (!type) return { ok: false, error: "receipt" };
    const month = new Date().toISOString().slice(0, 7);
    proofPath = `${month}/${crypto.randomUUID()}.${type.ext}`;
    const { error: upErr } = await db.storage.from("payment-proofs").upload(proofPath, buf, { contentType: type.mime, upsert: false });
    if (upErr) return { ok: false, error: "server" };
  }

  const { user } = await getSession();
  // Totals are not sent: the prepare_order trigger rebuilds every line from the products table.
  const { data, error } = await db
    .from("orders")
    .insert({
      user_id: user?.id ?? null,
      name: d.name,
      phone: d.phone,
      zone: d.zone,
      address: d.zone === "pickup" ? null : d.address,
      city: d.zone === "pickup" ? null : d.city,
      note: d.notes || null,
      payment_method: d.payment_method,
      payment_proof_path: proofPath,
      items: d.items.map((i) => ({ product_id: i.product_id, option: i.option || null, quantity: i.quantity })),
      quantity: 1,
    })
    .select("id, total, payment_method")
    .single();

  if (error) {
    if (proofPath) await db.storage.from("payment-proofs").remove([proofPath]);
    const msg = error.message || "";
    if (/sold out|unknown product|no price|choose an option/.test(msg)) return { ok: false, error: "unavailable" };
    if (/receipt/.test(msg)) return { ok: false, error: "receipt" };
    if (/address|zone|quantity|no items/.test(msg)) return { ok: false, error: "invalid" };
    console.error("placeOrder", msg);
    return { ok: false, error: "server" };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, id: data.id.slice(0, 8).toUpperCase(), total: Number(data.total), payment_method: data.payment_method };
}

const ReviewSchema = z.object({
  productId: UUID,
  slug: z.string().regex(/^[a-z0-9-]{2,80}$/),
  name: z.string().trim().min(2).max(60),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(3).max(1000),
  website: z.string().max(0).optional(),
});

export async function addReview(_prev, formData) {
  const parsed = ReviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false };
  if (!isSupabaseConfigured()) return { ok: false };
  if (!(await rateLimit("review", 3, 10 * 60_000))) return { ok: false };
  const d = parsed.data;
  const { error } = await createAdminClient().from("reviews").insert({ product_id: d.productId, name: d.name, rating: d.rating, comment: d.comment });
  if (error) return { ok: false };
  revalidatePath(`/products/${d.slug}`);
  revalidatePath("/");
  return { ok: true };
}

const MessageSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.union([z.literal(""), z.string().trim().regex(/^[+\d][\d\s-]{6,29}$/)]).optional().default(""),
  email: z.union([z.literal(""), z.string().trim().email().max(200)]).optional().default(""),
  message: z.string().trim().min(3).max(2000),
  website: z.string().max(0).optional(),
});

export async function sendMessage(_prev, formData) {
  const parsed = MessageSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success || (!parsed.data.phone && !parsed.data.email)) return { ok: false };
  if (!isSupabaseConfigured()) return { ok: false };
  if (!(await rateLimit("message", 3, 10 * 60_000))) return { ok: false };
  const d = parsed.data;
  const { error } = await createAdminClient().from("messages").insert({ name: d.name, phone: d.phone || null, email: d.email || null, message: d.message });
  if (error) return { ok: false };
  return { ok: true };
}
