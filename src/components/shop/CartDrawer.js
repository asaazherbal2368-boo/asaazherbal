"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import CartLines from "./CartLines";
import { cartSubtotal, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useHydrated } from "./useHydrated";

/** Re-checks the saved cart against the live catalogue: drops sold-out/deleted items, refreshes prices. */
export async function syncCart() {
  const { items, replace } = useCart.getState();
  if (!items.length) return null;
  const res = await fetch(`/api/cart?ids=${[...new Set(items.map((i) => i.productId))].join(",")}`).catch(() => null);
  if (!res?.ok) return null; // no answer: keep the cart; the order itself is checked again anyway
  const live = await res.json();
  const byId = new Map(live.map((p) => [p.id, p]));
  let removed = false;
  let updated = false;
  const next = [];
  for (const i of items) {
    const p = byId.get(i.productId);
    const optionOk = !p?.options?.length || p.options.includes(i.option);
    if (!p || p.sold_out || p.price === null || !optionOk) {
      removed = true;
      continue;
    }
    if (Number(p.price) !== Number(i.price)) updated = true;
    next.push({ ...i, price: p.price, name: p.name, slug: p.slug, image: p.images?.[0] || i.image });
  }
  replace(next);
  return removed ? "removed" : updated ? "updated" : null;
}

export default function CartDrawer({ t, locale }) {
  const hydrated = useHydrated();
  const open = useCart((s) => s.open);
  const setOpen = useCart((s) => s.setOpen);
  const items = useCart((s) => s.items);
  const [notice, setNotice] = useState(null);
  const panel = useRef(null);

  useEffect(() => {
    let alive = true;
    syncCart().then((n) => alive && n && setNotice(n));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    panel.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (!hydrated) return null;
  const close = () => setOpen(false);

  return (
    <>
      {notice && (
        <div className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-md rounded-lg bg-leaf-900 p-4 text-sm text-white shadow-xl" role="status">
          <p>{notice === "removed" ? t.cart.removedNotice : t.cart.updatedNotice}</p>
          <button type="button" className="mt-2 font-bold text-gold-300" onClick={() => setNotice(null)}>OK</button>
        </div>
      )}
      <div className={`fixed inset-0 z-40 bg-black/40 transition-opacity ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={close} aria-hidden="true" />
      <aside
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t.cart.title}
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-y-0 end-0 z-50 flex w-full max-w-md flex-col bg-cream shadow-2xl outline-none transition-transform duration-300 ${
          open ? "translate-x-0" : "ltr:translate-x-full rtl:-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-kraft-200 p-4">
          <h2 className="text-xl font-bold text-leaf-800">{t.cart.title}</h2>
          <button type="button" onClick={close} className="grid h-10 w-10 place-items-center rounded-full hover:bg-kraft-100" aria-label={t.cart.close}>✕</button>
        </div>
        <div className="flex-1 overflow-y-auto px-4">
          {items.length ? <CartLines t={t.cart} locale={locale} onNavigate={close} /> : <p className="py-10 text-center text-ink/60">{t.cart.empty}</p>}
        </div>
        <div className="border-t border-kraft-200 p-4">
          {items.length > 0 && (
            <p className="mb-3 flex justify-between text-lg font-bold">
              <span>{t.cart.subtotal}</span>
              <span dir="ltr">{formatPrice(cartSubtotal(items))}</span>
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Link href="/cart" onClick={close} className="btn-ghost justify-center text-leaf-800">{t.cart.viewCart}</Link>
            {items.length ? (
              <Link href="/checkout" onClick={close} className="btn-gold justify-center">{t.cart.checkout}</Link>
            ) : (
              <Link href="/products" onClick={close} className="btn-gold justify-center">{t.cart.continue}</Link>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
