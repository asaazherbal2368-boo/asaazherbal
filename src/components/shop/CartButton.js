"use client";
import Icon from "../Icon";
import { cartCount, useCart } from "@/lib/cart";
import { useHydrated } from "./useHydrated";

export default function CartButton({ label }) {
  const hydrated = useHydrated();
  const count = useCart((s) => cartCount(s.items));
  const setOpen = useCart((s) => s.setOpen);
  const n = hydrated ? count : 0;
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="relative grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
      aria-label={`${label}${n ? ` (${n})` : ""}`}
    >
      <Icon name="cart" className="h-6 w-6" />
      {n > 0 && (
        <span className="absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold-400 px-1 text-xs font-black text-gold-900">{n}</span>
      )}
    </button>
  );
}
