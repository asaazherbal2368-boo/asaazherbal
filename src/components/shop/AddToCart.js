"use client";
import { useState } from "react";
import Icon from "../Icon";
import { useCart } from "@/lib/cart";

export default function AddToCart({ product, t }) {
  const add = useCart((s) => s.add);
  const [option, setOption] = useState("");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const options = product.options || [];
  const unavailable = product.sold_out || product.price === null || product.price === undefined;

  if (product.sold_out) return <p className="rounded-md bg-red-50 px-4 py-3 font-bold text-red-700">{t.soldOut}</p>;
  if (unavailable) return <p className="rounded-md bg-gold-50 px-4 py-3 font-semibold text-gold-800">{t.priceSoon}</p>;

  function onAdd() {
    if (options.length && !option) return setError(t.chooseOption);
    setError("");
    add(product, option || null, qty);
  }

  return (
    <div className="grid gap-3">
      {options.length > 0 && (
        <label className="grid gap-1 text-sm font-semibold">
          {t.option}
          <select className="input" value={option} onChange={(e) => setOption(e.target.value)} required aria-invalid={Boolean(error)}>
            <option value="">—</option>
            {options.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </label>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-md border border-kraft-300 bg-white text-ink" dir="ltr">
          <button type="button" className="h-12 w-11 text-xl hover:bg-kraft-100" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="−">−</button>
          <span className="w-10 text-center text-lg font-bold" aria-label={t.qty}>{qty}</span>
          <button type="button" className="h-12 w-11 text-xl hover:bg-kraft-100" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="+">+</button>
        </div>
        <button type="button" onClick={onAdd} className="btn-gold h-12 flex-1 whitespace-nowrap text-lg">
          <Icon name="cart" className="h-5 w-5" /> {t.add}
        </button>
      </div>
      {error && <p className="text-sm font-semibold text-red-700" role="alert">{error}</p>}
    </div>
  );
}
