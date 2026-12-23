import Link from "next/link";
import Image from "next/image";
import { requireAdmin } from "@/lib/auth";
import { lockState } from "@/lib/admin-lock";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { logout } from "@/app/actions/auth";
import AppLock from "@/components/admin/AppLock";
import AdminNavLink from "@/components/admin/AdminNavLink";
import Icon from "@/components/Icon";
import SubmitButton from "@/components/SubmitButton";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "star" },
  { href: "/admin/products", label: "Products", icon: "box" },
  { href: "/admin/codes", label: "QR Codes", icon: "qr" },
  { href: "/admin/scan", label: "Scan Sale", icon: "check" },
  { href: "/admin/orders", label: "Orders", icon: "cart" },
  { href: "/admin/reviews", label: "Reviews", icon: "heart" },
  { href: "/admin/messages", label: "Messages", icon: "phone" },
  { href: "/admin/settings", label: "Settings", icon: "shield" },
];

export default async function AdminLayout({ children }) {
  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-xl p-10 text-center">
        <h1 className="text-2xl font-bold">Admin needs Supabase</h1>
        <p className="mt-3 text-ink/70">Add the Supabase keys to <code>.env.local</code> and run <code>supabase/schema.sql</code>. See SETUP.md.</p>
      </main>
    );
  }
  const { user } = await requireAdmin();
  const lock = await lockState(user.id);

  return (
    <div className="flex min-h-screen flex-col bg-kraft-100 lg:flex-row">
      <aside className="print:hidden bg-leaf-900 text-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0">
        <div className="flex items-center justify-between gap-2 p-4 lg:block">
          <Link href="/" className="inline-block">
            <Image src="/brand/logo.png" alt="Asaaz Herbal" width={120} height={55} className="h-12 w-auto" />
          </Link>
          <p className="hidden truncate text-xs text-white/60 lg:mt-3 lg:block">{user.email}</p>
          <form action={logout} className="lg:hidden">
            <SubmitButton className="rounded-md bg-gold-400 px-4 py-2 text-sm font-bold text-gold-900">Logout</SubmitButton>
          </form>
        </div>
        <nav className="overflow-x-auto px-2 pb-2 lg:pb-0" aria-label="Admin">
          <ul className="flex gap-1 lg:flex-col">
            {NAV.map((n) => (
              <li key={n.href}>
                <AdminNavLink href={n.href}><Icon name={n.icon} className="h-5 w-5" /> {n.label}</AdminNavLink>
              </li>
            ))}
          </ul>
        </nav>
        <form action={logout} className="hidden p-4 lg:block">
          <SubmitButton className="w-full rounded-md border border-white/20 px-3 py-2 text-sm text-white/80 hover:bg-white/10">Logout</SubmitButton>
        </form>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-8 print:p-0">{children}</main>
      {lock.on && <AppLock />}
    </div>
  );
}
