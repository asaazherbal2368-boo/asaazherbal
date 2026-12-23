import { getProducts } from "@/lib/data";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const revalidate = 3600;

export default async function sitemap() {
  const products = await getProducts().catch(() => []);
  const pages = ["", ...(products.length === 1 ? [] : ["/products"]), "/verify", "/about", "/contact"].map((p) => ({
    url: `${SITE}${p}`,
    changeFrequency: p === "" || p === "/products" ? "daily" : "monthly",
    priority: p === "" ? 1 : 0.7,
  }));
  return [
    ...pages,
    ...products.map((p) => ({ url: `${SITE}/products/${p.slug}`, images: (p.images || []).filter((i) => !i.endsWith(".svg")).map((i) => (i.startsWith("http") ? i : `${SITE}${i}`)), changeFrequency: "weekly", priority: 0.9 })),
  ];
}
