import Link from "next/link";
import Image from "next/image";
import { getI18n } from "@/lib/locale";
import { tr } from "@/lib/tr";

export default async function Footer({ settings, shopHref }) {
  const { t, locale } = await getI18n();
  const logo = settings.logo || "/brand/logo.png";
  const link = "inline-block py-1.5 text-white/85 transition-colors hover:text-gold-300";
  return (
    <footer className="mt-auto bg-leaf-900 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Image src={logo} alt={settings.brand} width={200} height={91} unoptimized={logo.endsWith(".svg")} className="h-20 w-auto" />
          <p className="mt-5 max-w-sm text-white/75">{t.about.body}</p>
        </div>
        <nav aria-label="Footer">
          <ul>
            <li><Link className={link} href={shopHref}>{t.nav.products}</Link></li>
            <li><Link className={link} href="/verify">{t.nav.verify}</Link></li>
            <li><Link className={link} href="/about">{t.nav.about}</Link></li>
            <li><Link className={link} href="/contact">{t.nav.contact}</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="font-semibold">{tr(settings.owner, locale)}</h2>
          <ul className="mt-2">
            {settings.phones?.map((p) => (
              <li key={p}><a href={`tel:${p.replace(/[^\d+]/g, "")}`} className={`${link} text-lg`} dir="ltr">{p}</a></li>
            ))}
            {settings.email && <li><a href={`mailto:${settings.email}`} className={link} dir="ltr">{settings.email}</a></li>}
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 px-4 py-5 text-center text-sm text-white/60">
        © {new Date().getFullYear()} {settings.brand}. {t.footer.rights}
      </p>
    </footer>
  );
}
