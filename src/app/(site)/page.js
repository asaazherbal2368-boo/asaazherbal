import Link from "next/link";
import Image, { getImageProps } from "next/image";
import { getI18n } from "@/lib/locale";
import { formatPrice, getPinnedReviews, getProducts, getSettings } from "@/lib/data";
import { tr } from "@/lib/i18n";
import { splitIngredients, splitUsage } from "@/lib/product-text";
import ProductCard from "@/components/ProductCard";
import ClipVideo from "@/components/ClipVideo";
import AddToCart from "@/components/shop/AddToCart";
import ReviewMedia from "@/components/ReviewMedia";
import Icon from "@/components/Icon";
import { FallingLeaves, GrowingVine, LeafShadows } from "@/components/Nature";

export const metadata = {
  title: { absolute: "Asaaz Herbal | Herbal Capsules & Slimming Qahwa in Pakistan" },
  description: "Fast Smarting Capsules Plus Qahwa by Hakeem Saleem. A herbal formula made to support weight loss and digestion. Order online, cash on delivery all over Pakistan.",
  alternates: { canonical: "/" },
};

const HERO_ALT = "Fast Smarting Capsules Plus Qahwa by Asaaz Herbal: pouches, gold heart tins and capsules on a stone counter";

function HeroPhoto() {
  const common = { alt: HERO_ALT, sizes: "(min-width: 1280px) 76vw, 100vw", quality: 75 };
  const { props: { srcSet: wide } } = getImageProps({ ...common, src: "/photos/hero-range.webp", width: 1344, height: 756 });
  const { props: { srcSet: small, ...img } } = getImageProps({ ...common, src: "/photos/hero-range-mobile.webp", width: 992, height: 711 });
  return (
    <picture>
      <source media="(min-width: 1280px), (min-width: 768px) and (max-width: 1023px)" srcSet={wide} sizes={common.sizes} />
      <img {...img} srcSet={small} alt={HERO_ALT} loading="eager" fetchPriority="high" className="hero-photo h-full w-full object-cover object-bottom lg:object-right-bottom" />
    </picture>
  );
}

export default async function HomePage() {
  const { t, locale, dir } = await getI18n();
  const [all, settings, reviews] = await Promise.all([getProducts(), getSettings(), getPinnedReviews()]);
  const products = [...all].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  const main = products[0];
  const others = products.slice(1, 7);
  const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": ["Store", "HealthAndBeautyBusiness"],
      "@id": `${SITE}/#store`,
      name: "Asaaz Herbal",
      alternateName: "Hakeem Saleem Asaaz Herbal Weight Loss Center",
      url: SITE,
      logo: `${SITE}/icons/icon-512.png`,
      image: `${SITE}/icons/og.jpg`,
      telephone: settings.phones?.[0],
      email: settings.email || undefined,
      areaServed: "PK",
      paymentAccepted: "Cash on delivery",
      ...(settings.address ? { address: { "@type": "PostalAddress", streetAddress: settings.address, addressCountry: "PK" } } : {}),
    },
    { "@context": "https://schema.org", "@type": "WebSite", name: "Asaaz Herbal", url: SITE, publisher: { "@id": `${SITE}/#store` } },
  ];
  const heroTitle = tr(settings.heroTitle, locale) || t.hero.title;
  const heroSubtitle = tr(settings.heroSubtitle, locale) || t.hero.subtitle;
  const isReal = /^[0-9a-f-]{36}$/.test(main?.id || "");
  const ingredients = splitIngredients(tr(main?.ingredients, locale));
  const usage = splitUsage(tr(main?.usage, locale));
  const price = formatPrice(main?.price);
  const wrap = "mx-auto max-w-7xl px-4 sm:px-6";
  const h2 = "font-display text-4xl leading-tight text-leaf-800 sm:text-5xl";

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* HERO: the photo has its free space on the left, so the text stays on the left in every language */}
      <section className="hero relative isolate overflow-hidden text-white" dir="ltr">
        <div className="relative flex flex-col xl:min-h-[clamp(35rem,44vw,46rem)] xl:justify-center">
          <div className="hero-in relative z-10 px-4 pb-2 pt-10 sm:px-6 lg:w-[43.5%] lg:py-14 xl:pr-6 xl:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]" dir={dir}>
            <h1>
              <span className="block font-display text-[clamp(3rem,5.9vw,6rem)] leading-none text-gold-300 rtl:text-[clamp(2.6rem,4.6vw,4.75rem)] rtl:leading-[1.7]">{t.home.brand}</span>
              <span className="mt-5 block text-2xl font-semibold leading-snug xl:text-3xl rtl:mt-1 rtl:leading-[1.9]">{heroTitle}</span>
            </h1>
            <p className="mt-4 max-w-md text-lg text-white/80">{heroSubtitle}</p>
            {main?.tagline?.ur && <p lang="ur" dir="rtl" className="font-urdu leading-loose mt-4 max-w-md text-2xl text-gold-300" style={{ textAlign: dir === "rtl" ? "right" : "left" }}>{main.tagline.ur}</p>}
            {main && (
              <div className="mt-7 max-w-md">
                {price && <p className="mb-4 text-3xl font-bold" dir="ltr" style={{ textAlign: dir === "rtl" ? "right" : "left" }}>{price}</p>}
                <AddToCart product={{ id: main.id, slug: main.slug, name: main.name, price: isReal ? main.price : null, images: main.images, options: main.options, sold_out: main.sold_out }} t={t.cart} />
              </div>
            )}
          </div>
          <div className="relative order-first aspect-[992/711] md:aspect-video lg:order-none lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[58%] xl:w-[76%]">
            <HeroPhoto />
          </div>
          <LeafShadows />
        </div>
        <FallingLeaves />
      </section>

      {/* HOW THE STORE WORKS */}
      <section className="border-b border-kraft-200 bg-white">
        <ul className={`${wrap} grid divide-y divide-kraft-200 md:grid-cols-3 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse`}>
          {t.home.facts.map(([title, body]) => (
            <li key={title} className="py-5 md:px-8 md:py-7 md:first:ps-0 md:last:pe-0">
              <p className="font-bold text-leaf-800">{title}</p>
              <p className="mt-0.5 text-ink/70">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* THE PRODUCT: photos, video and full description, nothing to click */}
      {main && (
        <section className="pt-20 lg:pt-28">
          <div className={`${wrap} grid items-start gap-12 ${main.video_url ? "lg:grid-cols-[1fr_auto] lg:gap-16" : ""}`}>
            <div>
              <h2 className={h2}>{tr(main.name, locale)}</h2>
              <p className="mt-3 text-xl font-semibold text-leaf-600 rtl:leading-loose">{tr(main.tagline, locale)}</p>
              <div className="mt-8 grid items-center gap-4 sm:grid-cols-2">
                {(main.images || []).slice(0, 2).map((src, i) => (
                  <Image key={src} src={src} alt={`${tr(main.name, locale)} ${i + 1}`} width={720} height={768} sizes="(max-width: 640px) 100vw, 40vw" className="h-auto w-full rounded-lg" />
                ))}
              </div>
              <div className="mt-8 max-w-3xl space-y-3 text-lg text-ink/85">
                {tr(main.description, locale).split("\n").filter(Boolean).map((line) => <p key={line}>{line}</p>)}
              </div>
            </div>
            {main.video_url && <ClipVideo src={main.video_url} start={main.video_start} end={main.video_end} className="mx-auto max-h-[44rem] w-auto max-w-full rounded-lg bg-black" />}
          </div>
        </section>
      )}

      {/* WHAT IT IS FOR */}
      <section className="py-20 lg:py-28">
        <div className={`${wrap} grid items-center gap-12 lg:grid-cols-[5fr_6fr] lg:gap-20`}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg sm:aspect-square lg:aspect-[4/5]">
            <Image src="/photos/capsules-closeup.webp" alt="Golden herbal capsules in an open heart tin" fill sizes="(max-width: 1024px) 100vw, 45vw" className="drift-photo object-cover" />
          </div>
          <div>
            <h2 className={h2}>{t.benefits.title}</h2>
            <ul className="mt-8 border-t border-kraft-200">
              {t.benefits.items.map((label) => (
                <li key={label} className="reveal border-b border-kraft-200 py-4 text-xl font-medium text-leaf-800 sm:text-2xl">{label}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* INGREDIENTS */}
      {ingredients.length > 0 && (
        <section className="bg-leaf-800 text-white">
          <div className="grid lg:grid-cols-2">
            <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[38rem]">
              <Image src="/photos/ingredients.webp" alt="Herbs, seeds, cinnamon and honey in small bowls on marble" fill sizes="(max-width: 1024px) 100vw, 50vw" className="drift-photo object-cover" />
            </div>
            <div className="px-4 py-16 sm:px-6 lg:px-16 lg:py-24">
              <h2 className="font-display text-4xl leading-tight sm:text-5xl">{t.home.inside}</h2>
              {ingredients.map((g) => (
                <div key={g.label || "all"} className="reveal mt-9 max-w-xl">
                  {g.label && <h3 className="text-lg font-bold text-gold-300">{g.label}</h3>}
                  <p className="mt-2 text-xl leading-relaxed text-white/90 rtl:leading-loose">{g.items.join(locale === "en" ? ", " : "، ")}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* HOW TO TAKE IT, with the vine that grows on scroll */}
      {usage.length > 0 && (
        <section className="py-20 lg:py-28">
          <div className={`${wrap} grid gap-12 lg:grid-cols-[6fr_5fr] lg:gap-20`}>
            <div className="grid grid-cols-[3.5rem_1fr] gap-5 sm:grid-cols-[6rem_1fr] sm:gap-8">
              <GrowingVine className="h-full max-h-[40rem] w-full" />
              <div>
                <h2 className={h2}>{t.home.howTo}</h2>
                {usage.map((u, i) => (
                  <div key={i} className="reveal mt-10">
                    {u.label && <h3 className="text-xl font-bold text-leaf-800">{u.label}</h3>}
                    <ol className="mt-2 space-y-2 text-lg text-ink/80">
                      {u.steps.map((s) => <li key={s}>{s}</li>)}
                    </ol>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative aspect-square overflow-hidden rounded-lg lg:aspect-auto lg:min-h-[36rem]">
              <Image src="/photos/qahwa-honey.webp" alt="A glass of herbal qahwa with honey" fill sizes="(max-width: 1024px) 100vw, 45vw" className="drift-photo object-cover" />
            </div>
          </div>
        </section>
      )}

      {/* OTHER PRODUCTS: appears by itself once the shop has more than one */}
      {others.length > 0 && (
        <section className="border-t border-kraft-200 py-20">
          <div className={wrap}>
            <h2 className={h2}>{t.products.title}</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((p) => <ProductCard key={p.id} product={p} locale={locale} t={t} />)}
            </div>
          </div>
        </section>
      )}

      {/* TESTIMONIALS: real buyer reviews the admin pinned; hidden when there are none */}
      {reviews.length > 0 && (
        <section className="border-t border-kraft-200 bg-white py-20">
          <div className={wrap}>
            <h2 className={h2}>{t.productX.reviews}</h2>
            <ul className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.map((r) => (
                <li key={r.id}>
                  <p className="text-gold-600" dir="ltr" aria-label={`${r.rating} / 5`}>{"★".repeat(r.rating)}</p>
                  <p className="mt-2 line-clamp-6 text-lg text-ink/85">{r.comment}</p>
                  <ReviewMedia review={r} className="mt-4" />
                  <p className="mt-4 font-bold text-leaf-800">{r.name}</p>
                  {r.products?.slug && <Link href={`/products/${r.products.slug}#reviews`} className="text-sm text-leaf-700 hover:underline">{tr(r.products.name, locale)}</Link>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* QUESTIONS */}
      <section className="border-t border-kraft-200 bg-white py-20 lg:py-24">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20`}>
          <div>
            <h2 className={h2}>{t.home.questions}</h2>
            <p className="mt-6 font-semibold text-leaf-800">{t.home.talk}</p>
            <ul className="mt-1">
              {settings.phones?.map((p) => (
                <li key={p}><a href={`tel:${p.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-2 py-1.5 text-xl font-semibold text-leaf-700 hover:underline" dir="ltr"><Icon name="phone" className="h-5 w-5" /> {p}</a></li>
              ))}
            </ul>
          </div>
          <div className="border-t border-kraft-200">
            {t.home.faq.map(([q, a]) => (
              <details key={q} className="faq group border-b border-kraft-200">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold text-leaf-800 [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden="true" className="text-2xl font-normal text-leaf-600 transition-transform duration-200 group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-2xl pb-6 text-ink/80">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* VERIFY */}
      <section className="bg-gold-400 text-gold-900">
        <div className={`${wrap} flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center`}>
          <div>
            <h2 className="font-display text-3xl sm:text-4xl">{t.verify.title}</h2>
            <p className="mt-2 max-w-xl text-gold-900/85">{t.verify.intro}</p>
          </div>
          <Link href="/verify" className="btn-green shrink-0"><Icon name="qr" className="h-5 w-5" /> {t.verify.scan}</Link>
        </div>
      </section>
    </>
  );
}
