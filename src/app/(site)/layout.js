import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getSettings } from "@/lib/data";
import { getI18n } from "@/lib/locale";
import CartDrawer from "@/components/shop/CartDrawer";
import WhatsAppFloat from "@/components/WhatsAppFloat";

export default async function SiteLayout({ children }) {
  const [settings, { t, locale }] = await Promise.all([getSettings(), getI18n()]);
  return (
    <>
      <Header settings={settings} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <CartDrawer t={{ cart: t.cart }} locale={locale} />
      <WhatsAppFloat number={settings.whatsapp} label={t.whatsappFloat} />
    </>
  );
}
