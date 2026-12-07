"use client";
import Link from "next/link";
import CartLines from "./CartLines";
import { cartSubtotal, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useHydrated } from "./useHydrated";

export default function CartPageClient({ t, locale }) {
  const hydrated = useHydrated();
  const items = useCart((s) => s.items);
  if (!hydrated) return <div className="card mt-6 h-40 animate-pulse" />;
  if (!items.length) {
    return (
      <div className="card mt-6 p-8 text-center">
        <p className="text-ink/70">{t.cart.empty}</p>
        <Link href="/products" className="btn-gold mt-4 inline-flex">{t.cart.continue}</Link>
      </div>
    );
  }
  return (
    <div className="card mt-6 p-6">
      <CartLines t={t.cart} locale={locale} />
      <p className="mt-4 flex justify-between border-t border-kraft-200 pt-4 text-xl font-black text-leaf-800">
        <span>{t.cart.subtotal}</span>
        <span dir="ltr">{formatPrice(cartSubtotal(items))}</span>
      </p>
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <Link href="/products" className="btn-ghost text-leaf-800">{t.cart.continue}</Link>
        <Link href="/checkout" className="btn-gold">{t.cart.checkout}</Link>
      </div>
    </div>
  );
}
