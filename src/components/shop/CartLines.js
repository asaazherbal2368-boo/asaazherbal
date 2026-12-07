"use client";
import Link from "next/link";
import MediaImage from "../MediaImage";
import { tr } from "@/lib/i18n";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/cart";

/** List of cart items with quantity controls. `compact` hides the controls (checkout summary). */
export default function CartLines({ t, locale, compact = false, onNavigate }) {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);

  return (
    <ul className="divide-y divide-kraft-200">
      {items.map((i) => (
        <li key={i.key} className="flex gap-3 py-3">
          <Link href={`/products/${i.slug}`} onClick={onNavigate} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-kraft-100">
            <MediaImage src={i.image} alt={tr(i.name, locale)} sizes="80px" className="object-cover" />
          </Link>
          <div className="min-w-0 flex-1">
            <Link href={`/products/${i.slug}`} onClick={onNavigate} className="line-clamp-2 font-semibold text-leaf-800 hover:underline">
              {tr(i.name, locale)}
            </Link>
            {i.option && <p className="text-sm text-ink/60">{i.option}</p>}
            <p className="text-sm font-bold text-gold-700">{formatPrice(i.price)}</p>
            {compact ? (
              <p className="text-sm text-ink/70">× {i.quantity}</p>
            ) : (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex items-center rounded-full border border-kraft-300" dir="ltr">
                  <button type="button" className="h-8 w-8 rounded-full text-lg" onClick={() => setQty(i.key, i.quantity - 1)} aria-label="−">−</button>
                  <span className="w-8 text-center font-semibold" aria-label={t.qty}>{i.quantity}</span>
                  <button type="button" className="h-8 w-8 rounded-full text-lg" onClick={() => setQty(i.key, i.quantity + 1)} aria-label="+">+</button>
                </div>
                <button type="button" className="text-sm text-red-700 hover:underline" onClick={() => remove(i.key)}>{t.remove}</button>
              </div>
            )}
          </div>
          <p className="shrink-0 font-bold" dir="ltr">{formatPrice(Number(i.price || 0) * i.quantity)}</p>
        </li>
      ))}
    </ul>
  );
}
