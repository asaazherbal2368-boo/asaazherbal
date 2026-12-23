/** @type {import('next').NextConfig} */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseOrigin = supabaseUrl ? new URL(supabaseUrl).origin : "";
const isDev = process.env.NODE_ENV !== "production";

// Content Security Policy: only our own origin, Supabase and Google fonts/APIs.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${supabaseOrigin ? ` ${supabaseOrigin}` : ""}`,
  `media-src 'self' blob:${supabaseOrigin ? ` ${supabaseOrigin}` : ""}`,
  "font-src 'self' data:",
  // googleapis.com: admin uploads go straight from the browser to Google Drive.
  `connect-src 'self' https://www.googleapis.com${supabaseOrigin ? ` ${supabaseOrigin} ${supabaseOrigin.replace(/^http/, "ws")}` : ""}`,
  // Google Maps embed on the contact page.
  "frame-src https://www.google.com https://maps.google.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://accounts.google.com",
  "object-src 'none'",
  "worker-src 'self'",
  "manifest-src 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Camera is needed for the QR scanner on our own pages only.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

// Everything that is not a shop page keeps its own address.
const SHOP_PAGE = "/:path((?!_next/|admin(?:/|$|-)|api/|auth/|brand/|icons/|photos/|(?:favicon\\.ico|icon\\.png|robots\\.txt|sitemap\\.xml|sw\\.js|offline\\.html)$).*)";

const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // One address only: logins and carts are kept per address.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.asaazherbal.com" }],
        destination: "https://asaazherbal.com/:path*",
        permanent: true,
      },
    ];
  },
  // Shop pages are ready-made once per language (app/[lang]). The visitor's "lang" cookie picks one.
  async rewrites() {
    const cookie = (value) => ({ type: "cookie", key: "lang", value });
    return {
      beforeFiles: [
        { source: SHOP_PAGE, has: [cookie("ur")], destination: "/ur/:path" },
        { source: SHOP_PAGE, has: [cookie("ar")], destination: "/ar/:path" },
        { source: SHOP_PAGE, missing: [cookie("ur|ar")], destination: "/en/:path" },
      ],
    };
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      { source: "/admin-sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
      { source: "/:dir(photos|brand|icons)/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
};

export default nextConfig;
