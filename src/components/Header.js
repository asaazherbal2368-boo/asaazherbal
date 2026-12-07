import Link from "next/link";
import Image from "next/image";
import { getI18n } from "@/lib/locale";
import { getSession } from "@/lib/auth";
import LangToggle from "./LangToggle";
import MobileMenu from "./MobileMenu";
import CartButton from "./shop/CartButton";

export default async function Header({ settings }) {
  const { t, locale } = await getI18n();
  const { user, profile } = await getSession();
  const links = [
    { href: "/", label: t.nav.home },
    { href: "/products", label: t.nav.products },
    { href: "/verify", label: t.nav.verify },
    { href: "/about", label: t.nav.about },
    { href: "/contact", label: t.nav.contact },
  ];
  const accountLink = user ? { href: "/account", label: t.nav.account } : { href: "/login", label: t.nav.login };
  const all = [...links, accountLink, ...(profile?.role === "admin" ? [{ href: "/admin", label: t.nav.admin }] : [])];

  return (
    <header className="sticky top-0 z-30 bg-leaf-900/95 text-white shadow-lg backdrop-blur">
      <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center" aria-label={settings.brand}>
          <Image src={settings.logo || "/brand/logo.png"} alt={settings.brand} width={160} height={73} priority unoptimized className="h-14 w-auto drop-shadow sm:h-16" />
        </Link>
        <nav className="hidden lg:block" aria-label="Main">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="whitespace-nowrap rounded-full px-3 py-2 font-medium text-white/90 transition hover:bg-white/10 hover:text-gold-300">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <span className="hidden sm:block"><LangToggle locale={locale} /></span>
          <Link href={accountLink.href} className="hidden rounded-full bg-gold-400 px-4 py-2 font-bold text-gold-900 lg:inline-block">
            {accountLink.label}
          </Link>
          {profile?.role === "admin" && (
            <Link href="/admin" className="hidden rounded-full border border-gold-300 px-4 py-2 font-semibold text-gold-200 lg:inline-block">
              {t.nav.admin}
            </Link>
          )}
          <CartButton label={t.cart.open} />
          <MobileMenu links={all} />
        </div>
      </div>
      <div className="flex justify-center pb-2 sm:hidden">
        <LangToggle locale={locale} />
      </div>
    </header>
  );
}
