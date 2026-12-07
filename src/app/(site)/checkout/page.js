import { getI18n } from "@/lib/locale";
import { getSettings } from "@/lib/data";
import { getSession } from "@/lib/auth";
import CheckoutForm from "@/components/shop/CheckoutForm";

export const metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const [{ t, locale }, settings, { profile }] = await Promise.all([getI18n(), getSettings(), getSession()]);
  // Only the public parts of the settings go to the browser.
  const pub = { whatsapp: settings.whatsapp, delivery: settings.delivery, payments: settings.payments };
  return (
    <section className="leaf-pattern py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h1 className="mb-6 font-display text-4xl font-black text-leaf-800">{t.checkout.title}</h1>
        <CheckoutForm
          t={{ checkout: t.checkout, cart: t.cart }}
          locale={locale}
          settings={pub}
          profile={profile ? { full_name: profile.full_name, phone: profile.phone } : null}
        />
      </div>
    </section>
  );
}
