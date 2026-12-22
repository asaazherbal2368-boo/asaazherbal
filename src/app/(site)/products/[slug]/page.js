import Link from "next/link";
import { notFound } from "next/navigation";
import { getI18n } from "@/lib/locale";
import { formatPrice, getProductBySlug, getProducts, getReviews, getSettings, hasReviewed } from "@/lib/data";
import { getSession } from "@/lib/auth";
import ReviewMedia from "@/components/ReviewMedia";
import { tr } from "@/lib/i18n";
import { fill } from "@/lib/i18n-shop";
import ProductGallery from "@/components/ProductGallery";
import ProductCard from "@/components/ProductCard";
import ClipVideo from "@/components/ClipVideo";
import AddToCart from "@/components/shop/AddToCart";
import ReviewForm from "@/components/shop/ReviewForm";
import Icon from "@/components/Icon";

export const revalidate = 60;

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const abs = (u) => (u ? (u.startsWith("http") ? u : `${SITE}${u}`) : undefined);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const image = product.images?.find((i) => !i.endsWith(".svg")) || product.images?.[0];
  const name = product.name?.en;
  const price = formatPrice(product.price);
  const title = price ? `${name} Price in Pakistan: ${price}` : name;
  const description = `${name} by Hakeem Saleem, Asaaz Herbal. ${price ? `${price}, cash` : "Cash"} on delivery all over Pakistan. See the ingredients and how to use it.`;
  return {
    title,
    description,
    alternates: { canonical: `/products/${slug}` },
    openGraph: { type: "website", siteName: "Asaaz Herbal", url: `/products/${slug}`, title, description, images: image ? [abs(image)] : [] },
    twitter: { card: "summary_large_image", title, description, images: image ? [abs(image)] : [] },
  };
}

function Lines({ text }) {
  return (
    <div className="space-y-2">
      {text.split("\n").filter(Boolean).map((line, i) => (
        <p key={i}>{line}</p>
      ))}
    </div>
  );
}

function Stars({ value, className = "" }) {
  return (
    <span className={`text-gold-500 ${className}`} dir="ltr" aria-label={`${value} / 5`}>
      {"★".repeat(value)}
      <span className="text-kraft-300">{"★".repeat(5 - value)}</span>
    </span>
  );
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const [{ t, locale }, product, settings, all] = await Promise.all([getI18n(), getProductBySlug(slug), getSettings(), getProducts()]);
  if (!product) notFound();
  const [{ reviews, ready }, { user, profile }] = await Promise.all([getReviews(product.id), getSession()]);
  const isBuyer = profile?.role === "customer";
  const reviewed = ready && isBuyer ? await hasReviewed(product.id, user.id) : false;

  const name = tr(product.name, locale);
  const price = formatPrice(product.price);
  const compare = formatPrice(product.compare_price);
  const link = `${SITE}/products/${product.slug}`;
  const waText = encodeURIComponent(fill(t.productX.waProduct, { name: product.name?.en || name, link }));
  const related = all.filter((p) => p.id !== product.id).slice(0, 3);
  const avg = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 0;
  const isReal = /^[0-9a-f-]{36}$/.test(product.id);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name?.en,
      description: product.description?.en,
      image: (product.images || []).map(abs),
      brand: { "@type": "Brand", name: "Asaaz Herbal" },
      sku: product.slug,
      ...(product.price !== null && product.price !== undefined
        ? {
            offers: {
              "@type": "Offer",
              url: link,
              priceCurrency: "PKR",
              price: Number(product.price),
              availability: product.sold_out ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
            },
          }
        : {}),
      ...(reviews.length ? { aggregateRating: { "@type": "AggregateRating", ratingValue: avg.toFixed(1), reviewCount: reviews.length } } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE}/products` },
        { "@type": "ListItem", position: 3, name: product.name?.en, item: link },
      ],
    },
  ];

  return (
    <article className="py-10 lg:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[6fr_5fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start"><ProductGallery images={product.images} alt={name} /></div>

        <div>
          <div className="flex flex-wrap gap-2">
            <span className={`text-sm font-bold ${product.sold_out ? "text-red-700" : "text-leaf-600"}`}>
              {product.sold_out ? t.cart.soldOut : t.shop.inStock}
            </span>
          </div>
          <h1 className="mt-2 font-display text-4xl leading-tight text-leaf-800 sm:text-5xl">{name}</h1>
          <p className="mt-3 text-lg text-ink/70">{tr(product.tagline, locale)}</p>
          {locale !== "ur" && product.tagline?.ur && <p lang="ur" dir="rtl" className="font-urdu leading-loose mt-1 text-xl text-leaf-700" style={{ textAlign: locale === "ar" ? "right" : "left" }}>{product.tagline.ur}</p>}
          {reviews.length > 0 && (
            <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-sm">
              <Stars value={Math.round(avg)} /> <span className="text-ink/60">({reviews.length})</span>
            </a>
          )}
          <p className="mt-5 text-3xl font-bold text-ink rtl:text-right" dir="ltr">
            {price || t.products.contactPrice}
            {price && compare && <s className="ms-3 text-lg font-normal text-ink/40">{compare}</s>}
          </p>
          {product.net_weight && (
            <p className="mt-2 text-sm text-ink/60">
              {t.product.netWeight}: <span dir="ltr">{product.net_weight}</span>
            </p>
          )}

          <div className="mt-6">
            <AddToCart
              product={{ id: product.id, slug: product.slug, name: product.name, price: isReal ? product.price : null, images: product.images, options: product.options, sold_out: product.sold_out }}
              t={t.cart}
            />
          </div>
          <a href={`https://wa.me/${settings.whatsapp}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="btn-green mt-3 w-full justify-center">
            <Icon name="whatsapp" className="h-5 w-5" /> {t.product.whatsapp}
          </a>

          <ul className="mt-6 grid gap-3 border-y border-kraft-200 py-5 text-ink/80">
            <li className="flex gap-2"><Icon name="box" className="h-5 w-5 shrink-0 text-leaf-600" /> {t.productX.delivery}</li>
            <li className="flex gap-2"><Icon name="shield" className="h-5 w-5 shrink-0 text-leaf-600" /> {t.productX.paymentInfo}</li>
          </ul>

          <div className="mt-6 text-ink/85">
            <Lines text={tr(product.description, locale)} />
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-xl font-bold text-leaf-800"><Icon name="leaf" /> {t.product.ingredients}</h2>
          <div className="mt-3 text-ink/80"><Lines text={tr(product.ingredients, locale)} /></div>
        </section>
        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-xl font-bold text-leaf-800"><Icon name="check" /> {t.product.usage}</h2>
          <div className="mt-3 text-ink/80"><Lines text={tr(product.usage, locale)} /></div>
        </section>
      </div>

      {product.video_url && (
        <section className="mx-auto mt-6 max-w-7xl px-4 sm:px-6">
          <div className="card overflow-hidden p-2">
            <ClipVideo src={product.video_url} start={product.video_start} end={product.video_end} className="mx-auto max-h-[44rem] w-auto max-w-full rounded-lg bg-black" />
          </div>
        </section>
      )}

      <section id="reviews" className="mx-auto mt-6 grid max-w-7xl scroll-mt-28 gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_380px]">
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-xl font-bold text-leaf-800"><Icon name="star" /> {t.productX.reviews}</h2>
          {reviews.length === 0 ? (
            <p className="mt-3 text-ink/60">{t.productX.noReviews}</p>
          ) : (
            <ul className="mt-3 divide-y divide-kraft-200">
              {reviews.map((r) => (
                <li key={r.id} className="py-4">
                  <p className="flex flex-wrap items-center gap-3">
                    <strong>{r.name}</strong> <Stars value={r.rating} />
                    <span className="text-xs text-ink/50">{new Date(r.created_at).toLocaleDateString("en-PK")}</span>
                  </p>
                  <p className="mt-1 whitespace-pre-line text-ink/80">{r.comment}</p>
                  <ReviewMedia review={r} className="mt-3" />
                </li>
              ))}
            </ul>
          )}
        </div>
        {ready && (
          <div className="card h-fit p-6">
            <h3 className="mb-3 text-lg font-bold text-leaf-800">{t.productX.writeReview}</h3>
            {reviewed ? (
              <p className="text-ink/75">{t.reviewX.already}</p>
            ) : isBuyer ? (
              <ReviewForm productId={product.id} slug={product.slug} defaultName={profile.full_name || ""} t={{ ...t.productX, ...t.reviewX }} />
            ) : (
              <>
                <p className="text-ink/75">{t.reviewX.loginFirst}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`} className="btn-green">{t.auth.login}</Link>
                  <Link href="/signup" className="btn-ghost text-leaf-800">{t.auth.signup}</Link>
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6">
          <h2 className="font-display text-3xl text-leaf-800">{t.productX.related}</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} locale={locale} t={t} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
