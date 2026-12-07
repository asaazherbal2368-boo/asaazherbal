import { getI18n } from "@/lib/locale";
import CartPageClient from "@/components/shop/CartPageClient";

export const metadata = { title: "Cart", robots: { index: false } };

export default async function CartPage() {
  const { t, locale } = await getI18n();
  return (
    <section className="leaf-pattern py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h1 className="font-display text-4xl font-black text-leaf-800">{t.cart.title}</h1>
        <CartPageClient t={{ cart: t.cart }} locale={locale} />
      </div>
    </section>
  );
}
