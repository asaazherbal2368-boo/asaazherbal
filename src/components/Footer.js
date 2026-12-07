import Link from "next/link";
import Image from "next/image";
import { getI18n } from "@/lib/locale";
import { tr } from "@/lib/i18n";

export default async function Footer({ settings }) {
  const { t, locale } = await getI18n();
  return (
    <footer className="mt-auto bg-luxe text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <div className="inline-block">
            <Image src={settings.logo || "/brand/logo.png"} alt={settings.brand} width={200} height={91} unoptimized className="h-24 w-auto" />
          </div>
          <p className="mt-4 text-white/80">{tr(settings.owner, locale)} — {settings.brand}</p>
          <p className="mt-2 font-display text-xl italic text-gold-300">{t.footer.tagline}</p>
        </div>
        <div>
          <h2 className="text-lg font-bold text-gold-300">{t.contact.title}</h2>
          <ul className="mt-4 space-y-2">
            {settings.phones?.map((p) => (
              <li key={p}>
                <a href={`tel:${p.replace(/[^\d+]/g, "")}`} className="text-lg font-semibold hover:text-gold-300" dir="ltr">
                  {p}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-white/70">{t.footer.nationwide}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid gap-2">
            <li><Link className="hover:text-gold-300" href="/products">{t.nav.products}</Link></li>
            <li><Link className="hover:text-gold-300" href="/verify">{t.nav.verify}</Link></li>
            <li><Link className="hover:text-gold-300" href="/about">{t.nav.about}</Link></li>
            <li><Link className="hover:text-gold-300" href="/contact">{t.nav.contact}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-sm text-white/60">
        © {new Date().getFullYear()} {settings.brand}. {t.footer.rights}
      </div>
    </footer>
  );
}
