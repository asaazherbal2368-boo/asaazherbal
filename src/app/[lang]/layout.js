import "../globals.css";
import { fontVars } from "@/lib/fonts";
import { getI18n } from "@/lib/locale";
import { getProducts, getSettings } from "@/lib/data";
import { LOCALES } from "@/lib/tr";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/shop/CartDrawer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { RemoveOldApp } from "@/components/ServiceWorker";

// Shop pages are built once per language and served from the CDN, so they open instantly.
// next.config.mjs picks the language from the "lang" cookie; the address never shows it.
// Saving anything in the admin panel rebuilds them at once; this is only the safety net (seconds).
export const revalidate = 300;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Asaaz Herbal | Herbal Capsules & Slimming Qahwa in Pakistan", template: "%s | Asaaz Herbal" },
  description:
    "Herbal capsules and slimming qahwa by Hakeem Saleem. Order online with cash on delivery all over Pakistan.",
  applicationName: "Asaaz Herbal",
  icons: { apple: "/icons/apple-touch-icon.png" },
  openGraph: { type: "website", siteName: "Asaaz Herbal", locale: "en_PK", images: [{ url: "/icons/og.jpg", width: 1200, height: 630, alt: "Asaaz Herbal Fast Smarting Capsules Plus Qahwa" }] },
  twitter: { card: "summary_large_image", images: ["/icons/og.jpg"] },
};

export const viewport = { themeColor: "#0c2a13", width: "device-width", initialScale: 1 };

export default async function ShopLayout({ children }) {
  const [settings, products, { t, locale, dir }] = await Promise.all([getSettings(), getProducts(), getI18n()]);
  // One product: the menu opens it directly instead of going through the list.
  const shopHref = products.length === 1 ? `/products/${products[0].slug}` : "/products";
  return (
    <html lang={locale} dir={dir} className={`${fontVars} h-full antialiased`}>
      <body className="min-h-full flex flex-col overflow-x-hidden font-sans">
        <Header settings={settings} shopHref={shopHref} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} shopHref={shopHref} />
        <CartDrawer t={{ cart: t.cart }} locale={locale} />
        <WhatsAppFloat number={settings.whatsapp} label={t.whatsappFloat} />
        <RemoveOldApp />
      </body>
    </html>
  );
}
