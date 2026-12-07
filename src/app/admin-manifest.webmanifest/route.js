// Admin app: installs separately, opens straight into the admin panel.
export function GET() {
  const body = {
    id: "/admin",
    name: "Asaaz Admin",
    short_name: "Asaaz Admin",
    description: "Manage products, QR codes, sales and orders.",
    start_url: "/admin?source=pwa",
    scope: "/admin",
    display: "standalone",
    orientation: "any",
    background_color: "#14431f",
    theme_color: "#14431f",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Scan sale", url: "/admin/scan" },
      { name: "Orders", url: "/admin/orders" },
    ],
  };
  return new Response(JSON.stringify(body), {
    headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" },
  });
}
