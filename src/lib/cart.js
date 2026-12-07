"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

// The cart lives in this browser only (localStorage). Prices here are for display:
// the database rebuilds every order line from the products table.
const keyOf = (productId, option) => `${productId}::${option || ""}`;

export const useCart = create(
  persist(
    (set) => ({
      items: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: (product, option, quantity) =>
        set((s) => {
          const key = keyOf(product.id, option);
          const found = s.items.find((i) => i.key === key);
          const items = found
            ? s.items.map((i) => (i.key === key ? { ...i, quantity: Math.min(20, i.quantity + quantity) } : i))
            : [
                ...s.items,
                { key, productId: product.id, slug: product.slug, name: product.name, image: product.images?.[0] || null, price: product.price, option: option || null, quantity: Math.min(20, quantity) },
              ];
          return { items: items.slice(0, 20), open: true };
        }),
      setQty: (key, quantity) => set((s) => ({ items: s.items.map((i) => (i.key === key ? { ...i, quantity: Math.max(1, Math.min(20, quantity)) } : i)) })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
      replace: (items) => set({ items }),
      clear: () => set({ items: [] }),
    }),
    { name: "asaaz-cart", version: 1, partialize: (s) => ({ items: s.items }) },
  ),
);

export const cartCount = (items) => items.reduce((n, i) => n + i.quantity, 0);
export const cartSubtotal = (items) => items.reduce((n, i) => n + Number(i.price || 0) * i.quantity, 0);
