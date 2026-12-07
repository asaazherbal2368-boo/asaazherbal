const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

// The admin panel is not listed here on purpose (it is noindex and needs an admin login).
export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/account", "/cart", "/checkout", "/api/"] }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
