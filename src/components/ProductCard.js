import Link from "next/link";
import MediaImage from "./MediaImage";
import { tr } from "@/lib/i18n";
import { LinkPending } from "./SubmitButton";
import { formatPrice } from "@/lib/format";

export default function ProductCard({ product, locale, t }) {
  const price = formatPrice(product.price);
  const compare = formatPrice(product.compare_price);
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group card flex flex-col overflow-hidden transition-colors hover:border-leaf-600"
    >
      <div className="relative aspect-square bg-white">
        <MediaImage
          src={product.images?.[0]}
          alt={tr(product.name, locale)}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={`transition-transform duration-700 ease-out group-hover:scale-[1.03] ${product.images?.[0]?.endsWith(".svg") ? "object-contain p-8" : "object-contain"}`}
        />
        <div className="absolute start-3 top-3 flex flex-wrap gap-2">
          {product.sold_out && <span className="rounded-full bg-red-700 px-3 py-1 text-xs font-bold text-white shadow">{t.cart.soldOut}</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-6">
        <h3 className="text-xl font-bold text-leaf-800">{tr(product.name, locale)}</h3>
        <p className="text-sm text-ink/70">{tr(product.tagline, locale)}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-lg font-bold text-ink">
            {price ? (
              <>
                {price} {compare && <s className="ms-2 text-sm font-normal text-ink/40">{compare}</s>}
              </>
            ) : (
              t.products.contactPrice
            )}
          </span>
          <span className="shrink-0 whitespace-nowrap relative font-semibold text-leaf-700 underline underline-offset-4">{t.products.view}<LinkPending /></span>
        </div>
      </div>
    </Link>
  );
}
