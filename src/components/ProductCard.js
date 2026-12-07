import Link from "next/link";
import MediaImage from "./MediaImage";
import { tr } from "@/lib/i18n";
import { formatPrice } from "@/lib/format";

export default function ProductCard({ product, locale, t }) {
  const price = formatPrice(product.price);
  const compare = formatPrice(product.compare_price);
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-xl hover:shadow-gold-700/15"
    >
      <div className="relative aspect-square bg-gradient-to-br from-kraft-100 via-gold-50 to-leaf-50">
        <MediaImage
          src={product.images?.[0]}
          alt={tr(product.name, locale)}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={`transition duration-500 group-hover:scale-105 ${product.images?.[0]?.endsWith(".svg") ? "object-contain p-8" : "object-cover"}`}
        />
        <div className="absolute start-3 top-3 flex flex-wrap gap-2">
          {product.featured && <span className="rounded-full bg-gold-400 px-3 py-1 text-xs font-black text-gold-900 shadow">{t.shop.featured}</span>}
          {product.sold_out && <span className="rounded-full bg-red-700 px-3 py-1 text-xs font-bold text-white shadow">{t.cart.soldOut}</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-6">
        <h3 className="text-xl font-bold text-leaf-800">{tr(product.name, locale)}</h3>
        <p className="text-sm text-ink/70">{tr(product.tagline, locale)}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-bold text-gold-700">
            {price ? (
              <>
                {price} {compare && <s className="ms-2 text-sm font-normal text-ink/40">{compare}</s>}
              </>
            ) : (
              t.products.contactPrice
            )}
          </span>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-leaf-600 px-4 py-2 text-sm font-semibold text-white group-hover:bg-leaf-700">{t.products.view}</span>
        </div>
      </div>
    </Link>
  );
}
