import "server-only";
import { cache } from "react";
import { createAdminClient, createPublicClient, isSupabaseConfigured } from "./supabase/server";
import { DEFAULT_SETTINGS, SEED_PRODUCTS } from "./seed";

const PRODUCT_FIELDS =
  "id, slug, name, tagline, description, ingredients, usage, price, compare_price, images, video_url, video_start, video_end, net_weight, is_published, sort, featured, sold_out, options, created_at";

export const getSettings = cache(async function getSettings() {
  if (!isSupabaseConfigured()) return DEFAULT_SETTINGS;
  try {
    const supabase = createPublicClient();
    const { data } = await supabase.from("site_settings").select("data").eq("id", 1).single();
    return { ...DEFAULT_SETTINGS, ...(data?.data || {}) };
  } catch {
    return DEFAULT_SETTINGS;
  }
});

export const getProducts = cache(async function getProducts() {
  if (!isSupabaseConfigured()) return SEED_PRODUCTS;
  const supabase = createPublicClient();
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
});

export const getProductBySlug = cache(async function getProductBySlug(slug) {
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return null;
  if (!isSupabaseConfigured()) return SEED_PRODUCTS.find((p) => p.slug === slug) || null;
  const supabase = createPublicClient();
  const { data } = await supabase.from("products").select(PRODUCT_FIELDS).eq("slug", slug).eq("is_published", true).maybeSingle();
  return data;
});

export { formatPrice } from "./format";

/** Reviews of one product. `ready` is false until the review columns exist in the database (supabase/reviews-media.sql). */
export async function getReviews(productId) {
  if (!isSupabaseConfigured() || !/^[0-9a-f-]{36}$/.test(productId)) return { reviews: [], ready: false };
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("reviews").select("id, name, rating, comment, created_at, images, video").eq("product_id", productId).order("created_at", { ascending: false }).limit(50);
  if (error) console.error("getReviews", error.message);
  return { reviews: data || [], ready: !error };
}

/** Has this buyer already reviewed the product? (Which account wrote a review is not public.) */
export async function hasReviewed(productId, userId) {
  const { count } = await createAdminClient().from("reviews").select("id", { count: "exact", head: true }).eq("product_id", productId).eq("user_id", userId);
  return Boolean(count);
}

/** Reviews the admin pinned: the testimonials on the home page. */
export async function getPinnedReviews(limit = 9) {
  if (!isSupabaseConfigured()) return [];
  const supabase = createPublicClient();
  const { data } = await supabase.from("reviews").select("id, name, rating, comment, images, video, products(slug, name)").eq("pinned", true).order("created_at", { ascending: false }).limit(limit);
  return data || [];
}
