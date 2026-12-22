import Link from "next/link";
import Image from "next/image";
import { getI18n } from "@/lib/locale";
import { getSession } from "@/lib/auth";
import LangToggle from "./LangToggle";
import MobileMenu from "./MobileMenu";
import NavLink from "./NavLink";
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
  const end = [accountLink, ...(profile?.role === "admin" ? [{ href: "/admin", label: t.nav.admin }] : [])];

  return (
    <>
      <div className="bg-leaf-800 text-sm text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6">
          <p className="min-w-0 text-white/90 rtl:leading-loose">{t.home.bar}</p>
          <LangToggle locale={locale} />
        </div>
      </div>
      <header className="sticky top-0 z-30 bg-leaf-900 text-white">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center" aria-label={settings.brand}>
            <Image src={settings.logo || "/brand/logo.png"} alt={settings.brand} width={140} height={64} loading="eager" unoptimized className="h-14 w-auto" />
          </Link>
          <nav className="hidden lg:block" aria-label="Main">
            <ul className="flex items-center gap-1">
              {links.map((l) => (
                <li key={l.href}><NavLink href={l.href}>{l.label}</NavLink></li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <ul className="hidden items-center lg:flex">
              {end.map((l) => (
                <li key={l.href}><NavLink href={l.href}>{l.label}</NavLink></li>
              ))}
            </ul>
            <CartButton label={t.cart.open} />
            <MobileMenu links={[...links, ...end]} />
          </div>
        </div>
      </header>
    </>
  );
}
