"use server";
import crypto from "node:crypto";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assertAdmin } from "@/lib/auth";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { CODE_ALPHABET, extractCode } from "@/lib/codes";
import { SEED_PRODUCTS } from "@/lib/seed";
import { REVIEW_BUCKET } from "@/lib/review-media";

// Every action here re-checks admin rights, and the database checks again with Row Level Security.

const ML = z.object({
  en: z.string().trim().max(5000).default(""),
  ur: z.string().trim().max(5000).default(""),
  ar: z.string().trim().max(5000).default(""),
});
const MEDIA = z
  .string()
  .trim()
  .max(500)
  .refine((u) => u.startsWith("/api/media/") || u.startsWith("/brand/") || /^\/photos\/[\w.-]+$/.test(u) || /^https:\/\/[\w.-]+\.supabase\.co\//.test(u), "Bad media URL");
const num = z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().min(0).max(10_000_000).nullable());

const ProductSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]{2,80}$/),
  name: ML.refine((v) => v.en.length >= 2, "English name is required"),
  tagline: ML,
  description: ML,
  ingredients: ML,
  usage: ML,
  price: num,
  compare_price: num,
  images: z.array(MEDIA).max(20),
  video_url: MEDIA.nullable(),
  video_start: num,
  video_end: num,
  net_weight: z.string().trim().max(40).nullable(),
  is_published: z.boolean(),
  featured: z.boolean(),
  sold_out: z.boolean(),
  options: z.array(z.string().trim().min(1).max(60)).max(30),
  sort: z.coerce.number().int().min(0).max(9999),
});

export async function saveProduct(id, payload) {
  await assertAdmin();
  const parsed = ProductSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  const d = parsed.data;
  if (d.video_start !== null && d.video_end !== null && d.video_end <= d.video_start) return { error: "Video end must be after start" };

  const supabase = await createClient();
  const row = { ...d, updated_at: new Date().toISOString() };
  const q = id ? supabase.from("products").update(row).eq("id", id) : supabase.from("products").insert(row);
  const { error } = await q;
  if (error) return { error: error.code === "23505" ? "This slug is already used" : error.message };
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function deleteProduct(formData) {
  await assertAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("products").delete().eq("id", id);
  revalidatePath("/", "layout");
}

export async function loadStarterProduct() {
  await assertAdmin();
  const supabase = await createClient();
  const rows = SEED_PRODUCTS.map(({ id: _id, ...p }) => p);
  await supabase.from("products").upsert(rows, { onConflict: "slug", ignoreDuplicates: true });
  revalidatePath("/", "layout");
}

function randomCode(len = 10) {
  const bytes = crypto.randomBytes(len);
  let s = "";
  for (let i = 0; i < len; i++) s += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return s;
}

export async function generateCodes(_prev, formData) {
  await assertAdmin();
  const parsed = z
    .object({ productId: z.string().uuid(), quantity: z.coerce.number().int().min(1).max(1000), note: z.string().trim().max(200).optional() })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Choose a product and a quantity from 1 to 1000." };
  const { productId, quantity, note } = parsed.data;

  const supabase = await createClient();
  const { data: batch, error: be } = await supabase
    .from("code_batches")
    .insert({ product_id: productId, quantity, note: note || null })
    .select("id")
    .single();
  if (be) return { error: be.message };

  const codes = new Set();
  while (codes.size < quantity) codes.add(randomCode());
  const { error } = await supabase
    .from("product_codes")
    .insert([...codes].map((code) => ({ code, product_id: productId, batch_id: batch.id })));
  if (error) {
    await supabase.from("code_batches").delete().eq("id", batch.id);
    return { error: "Could not save codes, please try again." };
  }
  revalidatePath("/admin/codes");
  return { ok: true, batchId: batch.id, count: quantity };
}

export async function markSold(raw) {
  await assertAdmin();
  const code = extractCode(raw);
  if (!code) return { ok: false, reason: "invalid" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("mark_code_sold", { p_code: code });
  if (error || !data?.ok) return { ok: false, reason: "not_found", code };
  const { data: p } = await supabase.from("products").select("name").eq("id", data.product_id).single();
  const { count } = await supabase
    .from("product_codes")
    .select("id", { count: "exact", head: true })
    .eq("product_id", data.product_id)
    .eq("status", "sold");
  revalidatePath("/admin");
  return { ok: true, code, product: p?.name?.en, sold: count };
}

export async function setCodeStatus(formData) {
  await assertAdmin();
  const code = extractCode(formData.get("code"));
  const status = z.enum(["active", "sold", "blocked"]).parse(formData.get("status"));
  if (!code) return;
  const supabase = await createClient();
  await supabase.from("product_codes").update({ status, sold_at: status === "sold" ? new Date().toISOString() : null }).eq("code", code);
  revalidatePath("/admin/codes");
}

export async function setOrderStatus(formData) {
  await assertAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  const status = z.enum(["new", "confirmed", "shipped", "delivered", "cancelled"]).parse(formData.get("status"));
  const supabase = await createClient();
  await supabase.from("orders").update({ status }).eq("id", id);
  revalidatePath("/admin", "layout");
}

export async function setPaymentStatus(formData) {
  await assertAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  const payment_status = z.enum(["verified", "rejected", "awaiting_verification"]).parse(formData.get("payment_status"));
  const supabase = await createClient();
  // Only advance-payment orders have a receipt to approve or reject.
  await supabase.from("orders").update({ payment_status }).eq("id", id).eq("payment_method", "transfer");
  revalidatePath("/admin", "layout");
}

export async function deleteOrder(formData) {
  await assertAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  const supabase = await createClient();
  const { data: order } = await supabase.from("orders").select("payment_proof_path").eq("id", id).maybeSingle();
  if (!order) return;
  if (order.payment_proof_path) await createAdminClient().storage.from("payment-proofs").remove([order.payment_proof_path]);
  await supabase.from("orders").delete().eq("id", id);
  revalidatePath("/admin", "layout");
}

export async function toggleProductFlag(formData) {
  await assertAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  const flag = z.enum(["sold_out", "featured", "is_published"]).parse(formData.get("flag"));
  const value = formData.get("value") === "true";
  const supabase = await createClient();
  await supabase.from("products").update({ [flag]: value, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/", "layout");
}

export async function deleteReview(formData) {
  await assertAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  const supabase = await createClient();
  const { data } = await supabase.from("reviews").delete().eq("id", id).select("images, video");
  const files = (data || []).flatMap((r) => [...r.images, r.video]).filter(Boolean);
  if (files.length) await createAdminClient().storage.from(REVIEW_BUCKET).remove(files);
  revalidatePath("/", "layout");
}

/** Pinned reviews are the testimonials on the home page. */
export async function pinReview(formData) {
  await assertAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  await createAdminClient().from("reviews").update({ pinned: formData.get("pinned") === "true" }).eq("id", id);
  revalidatePath("/", "layout");
}

export async function deleteMessage(formData) {
  await assertAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("messages").delete().eq("id", id);
  revalidatePath("/admin/messages");
}

const SettingsSchema = z.object({
  phones: z.array(z.string().trim().regex(/^[+\d][\d\s-]{6,29}$/)).max(4),
  whatsapp: z.string().trim().regex(/^\d{8,15}$/),
  logo: MEDIA,
  heroTitle: ML,
  heroSubtitle: ML,
  email: z.union([z.literal(""), z.string().trim().email().max(200)]),
  instagram: z.string().trim().max(60),
  address: z.string().trim().max(300),
  mapQuery: z.string().trim().max(300),
  delivery: z.object({ local: z.coerce.number().int().min(0).max(100000), other: z.coerce.number().int().min(0).max(100000) }),
  payments: z.object({
    bank: z.object({ name: z.string().trim().max(80), title: z.string().trim().max(120), number: z.string().trim().max(40), iban: z.string().trim().max(40) }),
    jazzcash: z.object({ title: z.string().trim().max(120), number: z.string().trim().max(20) }),
    easypaisa: z.object({ title: z.string().trim().max(120), number: z.string().trim().max(20) }),
  }),
});

export async function saveSettings(_prev, formData) {
  await assertAdmin();
  const parsed = SettingsSchema.safeParse({
    phones: String(formData.get("phones") || "")
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean),
    whatsapp: formData.get("whatsapp"),
    logo: formData.get("logo") || "/brand/logo.png",
    heroTitle: { en: formData.get("heroTitle_en") || "", ur: formData.get("heroTitle_ur") || "", ar: formData.get("heroTitle_ar") || "" },
    heroSubtitle: { en: formData.get("heroSubtitle_en") || "", ur: formData.get("heroSubtitle_ur") || "", ar: formData.get("heroSubtitle_ar") || "" },
    email: formData.get("email") || "",
    instagram: formData.get("instagram") || "",
    address: formData.get("address") || "",
    mapQuery: formData.get("mapQuery") || "",
    delivery: { local: formData.get("fee_local") || 0, other: formData.get("fee_other") || 0 },
    payments: {
      bank: { name: formData.get("bank_name") || "", title: formData.get("bank_title") || "", number: formData.get("bank_number") || "", iban: formData.get("bank_iban") || "" },
      jazzcash: { title: formData.get("jc_title") || "", number: formData.get("jc_number") || "" },
      easypaisa: { title: formData.get("ep_title") || "", number: formData.get("ep_number") || "" },
    },
  });
  if (!parsed.success) return { error: "Check the phone numbers (e.g. 0301-4765517), WhatsApp number (e.g. 923424297700), email and delivery fees." };
  const supabase = await createClient();
  const { data: cur } = await supabase.from("site_settings").select("data").eq("id", 1).single();
  const { error } = await supabase
    .from("site_settings")
    .update({ data: { ...(cur?.data || {}), ...parsed.data }, updated_at: new Date().toISOString() })
    .eq("id", 1);
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { saved: true };
}
