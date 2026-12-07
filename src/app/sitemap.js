import { getProducts } from "@/lib/data";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export default async function sitemap() {
  const products = await getProducts().catch(() => []);
  const now = new Date();
  const pages = ["", "/products", "/verify", "/about", "/contact"].map((p) => ({
    url: `${SITE}${p}`,
    lastModified: now,
    changeFrequency: p === "" || p === "/products" ? "daily" : "monthly",
    priority: p === "" ? 1 : 0.7,
  }));
  return [
    ...pages,
    ...products.map((p) => ({ url: `${SITE}/products/${p.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.9 })),
  ];
}
