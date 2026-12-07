import "server-only";
import { createClient, isSupabaseConfigured } from "./supabase/server";
import { DEFAULT_SETTINGS, SEED_PRODUCTS } from "./seed";

const PRODUCT_FIELDS =
  "id, slug, name, tagline, description, ingredients, usage, price, compare_price, images, video_url, video_start, video_end, net_weight, is_published, sort, featured, sold_out, options, created_at";

export async function getSettings() {
  if (!isSupabaseConfigured()) return DEFAULT_SETTINGS;
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("site_settings").select("data").eq("id", 1).single();
    return { ...DEFAULT_SETTINGS, ...(data?.data || {}) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getProducts() {
  if (!isSupabaseConfigured()) return SEED_PRODUCTS;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_FIELDS)
    .eq("is_published", true)
    .order("sort")
    .order("created_at");
  if (error) {
    console.error("getProducts", error.message);
    return [];
  }
  return data.length ? data : [];
}

export async function getProductBySlug(slug) {
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return null;
  if (!isSupabaseConfigured()) return SEED_PRODUCTS.find((p) => p.slug === slug) || null;
  const supabase = await createClient();
  const { data } = await supabase.from("products").select(PRODUCT_FIELDS).eq("slug", slug).eq("is_published", true).maybeSingle();
  return data;
}

export { formatPrice } from "./format";

export async function getReviews(productId) {
  if (!isSupabaseConfigured() || !/^[0-9a-f-]{36}$/.test(productId)) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("reviews").select("id, name, rating, comment, created_at").eq("product_id", productId).order("created_at", { ascending: false }).limit(50);
  return data || [];
}

export async function getLatestReviews(limit = 6) {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("reviews").select("id, name, rating, comment, created_at, products(slug, name)").gte("rating", 4).order("created_at", { ascending: false }).limit(limit);
  return data || [];
}
