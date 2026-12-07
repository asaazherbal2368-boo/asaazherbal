import Link from "next/link";
import Image from "next/image";
import { getI18n } from "@/lib/locale";
import { getLatestReviews, getProducts, getSettings } from "@/lib/data";
import { tr } from "@/lib/i18n";
import ProductCard from "@/components/ProductCard";
import Icon from "@/components/Icon";

const BENEFIT_ICONS = ["fat", "scale", "flame", "bolt", "gut", "fit"];
const TRUST_ICONS = ["leaf", "shield", "heart", "star"];

export default async function HomePage() {
  const { t, locale } = await getI18n();
  const [all, settings, reviews] = await Promise.all([getProducts(), getSettings(), getLatestReviews(6)]);
  const products = [...all].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["Store", "HealthAndBeautyBusiness"],
    name: "Hakeem Saleem Asaaz Herbal — Weight Loss Center",
    url: SITE,
    logo: `${SITE}/icons/icon-512.png`,
    image: `${SITE}/icons/og.png`,
    telephone: settings.phones?.[0],
    email: settings.email || undefined,
    ...(settings.address ? { address: { "@type": "PostalAddress", streetAddress: settings.address, addressCountry: "PK" } } : { areaServed: "PK" }),
    priceRange: "Rs",
  };
  const heroTitle = tr(settings.heroTitle, locale) || t.hero.title;
  const heroSubtitle = tr(settings.heroSubtitle, locale) || t.hero.subtitle;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[#2a1a0c] text-white">
        <Image src="/photos/hero.webp" alt="Fast Smarting Capsules Plus Qahwa pouch, heart tin and qahwa on a gold stand" fill priority sizes="100vw" className="-z-10 object-cover object-[70%_50%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/70 via-black/55 to-black/30 md:bg-gradient-to-r md:from-black/80 md:via-black/50 md:to-transparent rtl:md:bg-gradient-to-l" />
        <div className="mx-auto flex min-h-[560px] max-w-7xl items-center px-4 py-16 sm:px-6 md:min-h-[640px]">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-leaf-600 px-4 py-1.5 text-sm font-bold text-white ring-2 ring-gold-300/60">
              <Icon name="leaf" className="h-4 w-4" /> {t.hero.badge}
            </span>
            <h1 className={`mt-6 text-4xl font-black leading-tight sm:text-6xl ${locale === "en" ? "font-display italic" : ""}`}>
              <span className="text-foil box-decoration-clone px-2 drop-shadow-[0_3px_0_rgba(122,61,0,.6)]">{heroTitle}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/90">{heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="btn-gold text-lg">
                <Icon name="cart" className="h-5 w-5" /> {t.hero.shop}
              </Link>
              <Link href="/verify" className="btn-ghost text-gold-200">
                <Icon name="qr" className="h-5 w-5" /> {t.hero.verify}
              </Link>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/85">
              {t.trust.map((label, i) => (
                <li key={label} className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-gold-400/25 text-gold-300">
                    <Icon name={TRUST_ICONS[i]} className="h-4 w-4" />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="leaf-pattern py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center font-display text-3xl font-black text-leaf-800 sm:text-4xl">{t.benefits.title}</h2>
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {t.benefits.items.map((label, i) => (
              <li key={label} className="card flex flex-col items-center gap-3 p-5 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gold-sheen text-gold-900 shadow-md">
                  <Icon name={BENEFIT_ICONS[i]} className="h-8 w-8" />
                </span>
                <span className="font-semibold text-leaf-800">{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="bg-kraft-100 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-black text-leaf-800 sm:text-4xl">{t.products.title}</h2>
            <Link href="/products" className="font-semibold text-leaf-600 hover:underline">{t.products.view} →</Link>
          </div>
          {products.length === 0 ? (
            <p className="mt-8 text-ink/70">{t.products.none}</p>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.slice(0, 6).map((p) => (
                <ProductCard key={p.id} product={p} locale={locale} t={t} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CAPSULES + QAHWA STORY */}
      <section className="py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div className="relative mx-auto grid w-full max-w-lg grid-cols-2 gap-4">
            <div className="card relative aspect-square overflow-hidden">
              <Image src="/photos/capsules-closeup.webp" alt="Golden herbal capsules in the heart tin" fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" />
            </div>
            <div className="card relative mt-10 aspect-square overflow-hidden">
              <Image src="/photos/qahwa-honey.webp" alt="Slimming qahwa with honey and herbs" fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" />
            </div>
          </div>
          <div>
            <h2 className="font-display text-3xl font-black text-leaf-800 sm:text-4xl">{t.about.title}</h2>
            <p className="mt-4 text-lg text-ink/80">{t.about.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {settings.phones?.map((p) => (
                <a key={p} href={`tel:${p.replace(/[^\d+]/g, "")}`} className="btn-green" dir="ltr">
                  <Icon name="phone" className="h-5 w-5" /> {p}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* REVIEWS (only real ones; hidden when there are none) */}
      {reviews.length > 0 && (
        <section className="bg-kraft-100 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 className="text-center font-display text-3xl font-black text-leaf-800 sm:text-4xl">{t.productX.reviews}</h2>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.map((r) => (
                <li key={r.id} className="card p-6">
                  <p className="text-xl text-gold-500" dir="ltr" aria-label={`${r.rating} / 5`}>{"★".repeat(r.rating)}</p>
                  <p className="mt-2 line-clamp-5 text-ink/80">“{r.comment}”</p>
                  <p className="mt-3 font-bold text-leaf-800">{r.name}</p>
                  {r.products?.slug && (
                    <Link href={`/products/${r.products.slug}`} className="text-sm text-leaf-600 hover:underline">{tr(r.products.name, locale)}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* VERIFY CTA */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 rounded-3xl bg-gold-sheen p-10 text-center shadow-xl md:flex-row md:text-start">
          <span className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-gold-900 text-gold-300">
            <Icon name="qr" className="h-10 w-10" />
          </span>
          <div className="flex-1">
            <h2 className="text-2xl font-black text-gold-900">{t.verify.title}</h2>
            <p className="mt-1 text-gold-900/80">{t.verify.intro}</p>
          </div>
          <Link href="/verify" className="rounded-full bg-leaf-800 px-8 py-4 font-bold text-white hover:bg-leaf-900">{t.verify.scan}</Link>
        </div>
      </section>
    </>
  );
}
