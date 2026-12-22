import Image from "next/image";
import Link from "next/link";
import { getI18n } from "@/lib/locale";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { tr } from "@/lib/i18n";
import { logout } from "@/app/actions/auth";
import ProfileForm from "@/components/ProfileForm";
import Icon from "@/components/Icon";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "My Account", robots: { index: false } };

export default async function AccountPage() {
  const { user, profile } = await requireUser("/account");
  const { t, locale } = await getI18n();
  const supabase = await createClient();

  // Row Level Security makes sure these only return this customer's own rows.
  const [{ data: orders }, { data: verifs }] = await Promise.all([
    supabase.from("orders").select("id, quantity, total, items, status, created_at, products(slug, name)").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50),
    supabase
      .from("verifications")
      .select("id, created_at, product_codes(code, products(slug, name, images))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const fmt = (d) => new Date(d).toLocaleDateString(locale === "en" ? "en-PK" : locale === "ur" ? "ur-PK" : "ar");

  return (
    <section className="py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl text-leaf-800">{t.account.title}</h1>
            <p className="text-ink/60" dir="ltr">{user.email}</p>
          </div>
          <form action={logout}>
            <SubmitButton className="btn-ghost text-leaf-800">{t.account.logout}</SubmitButton>
          </form>
        </div>

        {profile?.role === "admin" && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-leaf-800 p-5 text-white" dir="ltr">
            <p>
              <b>You are the admin.</b> Customers&apos; orders, receipts, reviews and messages are in the admin panel.
              This page only lists orders you placed yourself.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/admin/orders" className="btn-gold">All orders</Link>
              <Link href="/admin" className="btn-ghost text-gold-200">Admin panel</Link>
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="card p-6">
            <h2 className="mb-4 text-xl font-bold text-leaf-800">{t.account.profile}</h2>
            <ProfileForm profile={profile} t={t.account} labels={{ name: t.auth.name, phone: t.order.phone }} />
          </div>

          <div className="card p-6 lg:col-span-2">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-leaf-800"><Icon name="box" /> {t.account.orders}</h2>
            {!orders?.length ? (
              <p className="text-ink/60">{t.account.noOrders}</p>
            ) : (
              <ul className="divide-y divide-kraft-200">
                {orders.map((o) => (
                  <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <span className="font-semibold">#{o.id.slice(0, 8).toUpperCase()} · {Array.isArray(o.items) && o.items.length ? o.items.map((i) => `${tr(i.name, locale)} × ${i.quantity}`).join(", ") : `${tr(o.products?.name, locale)} × ${o.quantity}`}{o.total ? ` · Rs ${Number(o.total).toLocaleString("en-PK")}` : ""}</span>
                    <span className="text-sm text-ink/60">{fmt(o.created_at)}</span>
                    <span className="rounded-full bg-gold-100 px-3 py-1 text-sm font-semibold text-gold-800">{t.status[o.status]}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card p-6 lg:col-span-3">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-leaf-800"><Icon name="shield" /> {t.account.verified}</h2>
            {!verifs?.length ? (
              <p className="text-ink/60">
                {t.account.noVerified} <Link href="/verify" className="font-semibold text-leaf-700 underline">{t.nav.verify}</Link>
              </p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {verifs.map((v) => {
                  const p = v.product_codes?.products;
                  return (
                    <li key={v.id} className="flex items-center gap-3 rounded-lg border border-kraft-200 p-3">
                      {p?.images?.[0] && (
                        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-kraft-100">
                          <Image src={p.images[0]} alt="" fill sizes="56px" unoptimized={p.images[0].endsWith(".svg")} className="object-contain p-1" />
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{tr(p?.name, locale)}</span>
                        <span className="block font-mono text-xs text-ink/50" dir="ltr">{v.product_codes?.code} · {fmt(v.created_at)}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
