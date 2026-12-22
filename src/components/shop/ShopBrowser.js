"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import ProductCard from "../ProductCard";
import MediaImage from "../MediaImage";
import AddToCart from "./AddToCart";
import { LinkPending } from "../SubmitButton";
import { tr } from "@/lib/i18n";
import { formatPrice } from "@/lib/format";

const norm = (s) => String(s || "").toLowerCase();

/** While the shop has one product it is shown large, not as a lonely card in a grid. */
function SingleProduct({ product, t, locale }) {
  const name = tr(product.name, locale);
  const href = `/products/${product.slug}`;
  const price = formatPrice(product.price);
  return (
    <div className="mt-8 grid overflow-hidden rounded-lg border border-kraft-200 bg-white lg:grid-cols-2">
      <Link href={href} className="relative block aspect-square overflow-hidden" aria-label={name}>
        <MediaImage src={product.images?.[0]} alt={name} priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]" />
      </Link>
      <div className="flex flex-col justify-center gap-5 p-6 sm:p-10 lg:p-14">
        <div>
          <h2 className="font-display text-3xl leading-tight text-leaf-800 sm:text-4xl">{name}</h2>
          <p className="mt-3 text-lg text-ink/70">{tr(product.tagline, locale)}</p>
        </div>
        <p className="text-3xl font-bold rtl:text-right" dir="ltr">{price || t.products.contactPrice}</p>
        <AddToCart product={{ ...product, price: /^[0-9a-f-]{36}$/.test(product.id) ? product.price : null }} t={t.cart} />
        <Link href={href} className="relative self-start py-2 font-semibold text-leaf-700 underline underline-offset-4">{t.products.view}<LinkPending /></Link>
      </div>
    </div>
  );
}

/** Search (all languages), sort and "hide sold out" for the shop page. */
export default function ShopBrowser({ products, t, locale }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("newest");
  const [hideSold, setHideSold] = useState(false);

  const list = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    let out = products.filter((p) => {
      if (hideSold && p.sold_out) return false;
      if (!words.length) return true;
      const hay = norm([...Object.values(p.name || {}), ...Object.values(p.tagline || {}), ...Object.values(p.description || {})].join(" "));
      return words.every((w) => hay.includes(w));
    });
    const price = (p) => (p.price === null || p.price === undefined ? Infinity : Number(p.price));
    if (sort === "priceUp") out = [...out].sort((a, b) => price(a) - price(b));
    else if (sort === "priceDown") out = [...out].sort((a, b) => (price(b) === Infinity ? -1 : price(b)) - (price(a) === Infinity ? -1 : price(a)));
    else out = [...out].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    return out;
  }, [products, q, sort, hideSold]);

  if (products.length === 1) return <SingleProduct product={products[0]} t={t} locale={locale} />;

  return (
    <>
      <div className={`mt-6 ${products.length < 4 ? "hidden" : "flex"} flex-wrap items-center gap-3`}>
        <label className="min-w-56 flex-1">
          <span className="sr-only">{t.shop.search}</span>
          <input type="search" className="input" placeholder={t.shop.search} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          {t.shop.sort}
          <select className="input py-2" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">{t.shop.newest}</option>
            <option value="priceUp">{t.shop.priceUp}</option>
            <option value="priceDown">{t.shop.priceDown}</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={hideSold} onChange={(e) => setHideSold(e.target.checked)} className="h-5 w-5 accent-leaf-600" />
          {t.shop.hideSold}
        </label>
      </div>
      {list.length === 0 ? (
        <p className="mt-10 text-center text-ink/70">{t.shop.noResults}</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} locale={locale} t={t} />
          ))}
        </div>
      )}
    </>
  );
}
