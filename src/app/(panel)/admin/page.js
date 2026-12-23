import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { lockState } from "@/lib/admin-lock";
import LockSwitch from "@/components/admin/LockSwitch";
import { formatPrice } from "@/lib/format";
import { orderStatRows, orderStats } from "@/lib/order-stats";

export const metadata = { title: "Dashboard" };

function Stat({ label, value, hint, href }) {
  const body = (
    <div className={`card h-full p-5 ${href ? "transition-colors hover:border-leaf-600" : ""}`}>
      <p className="text-sm text-ink/70">{label}</p>
      <p className="mt-1 whitespace-nowrap text-[clamp(1.25rem,2vw,1.875rem)] font-bold text-leaf-800">{value ?? 0}</p>
      {hint && <p className="mt-1 text-xs text-ink/60">{hint}</p>}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

function Group({ title, children }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-leaf-800">{title}</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{children}</div>
    </section>
  );
}

const rs = (n) => formatPrice(n || 0);

export default async function AdminDashboard() {
  const { user } = await requireAdmin();
  const lock = await lockState(user.id);
  const supabase = await createClient();
  const count = async (q) => (await q).count ?? 0;
  const codes = (status) => {
    const q = supabase.from("product_codes").select("id", { count: "exact", head: true });
    return count(status ? q.eq("status", status) : q);
  };
  const [orders, { data: products }, made, sold, unsold, scans, reviews, messages, { data: latest }, { data: codeStats }] = await Promise.all([
    orderStatRows(supabase),
    supabase.from("products").select("id, name, sold_out, is_published").order("sort"),
    codes(),
    codes("sold"),
    codes("active"),
    count(supabase.from("verifications").select("id", { count: "exact", head: true })),
    count(supabase.from("reviews").select("id", { count: "exact", head: true })),
    count(supabase.from("messages").select("id", { count: "exact", head: true })),
    supabase.from("orders").select("id, name, total, status, payment_status, created_at").order("created_at", { ascending: false }).limit(6),
    supabase.from("product_stats").select("*"),
  ]);
  const s = orderStats(orders);
  const codesOf = Object.fromEntries((codeStats || []).map((c) => [c.product_id, c]));

  return (
    <div className="grid gap-8">
      <h1 className="text-3xl font-bold text-leaf-800">Dashboard</h1>
      <LockSwitch on={lock.on} invite />

      <Group title="Money">
        <Stat label="Revenue received" value={rs(s.revenue)} hint="Cash orders delivered + online payments approved" />
        <Stat label="Received from this month's orders" value={rs(s.revenueMonth)} />
        <Stat label="Still to receive" value={rs(s.due)} hint="Open orders not paid yet" />
        <Stat label="Receipts to check" value={s.receipts} href="/admin/orders?pay=awaiting_verification" />
      </Group>

      <Group title="Orders">
        <Stat label="Total orders" value={s.total} hint={`${s.status.cancelled} cancelled`} href="/admin/orders" />
        <Stat label="New orders" value={s.status.new} href="/admin/orders?status=new" />
        <Stat label="Confirmed or shipped" value={s.status.confirmed + s.status.shipped} hint={`${s.status.confirmed} confirmed, ${s.status.shipped} shipped`} href="/admin/orders" />
        <Stat label="Delivered" value={s.status.delivered} href="/admin/orders?status=delivered" />
      </Group>

      <Group title="Shop">
        <Stat label="Products" value={products?.length} hint={`${(products || []).filter((p) => p.is_published && !p.sold_out).length} on sale now`} href="/admin/products" />
        <Stat label="QR codes made" value={made} hint={`${sold} sold, ${unsold} not sold yet`} href="/admin/codes" />
        <Stat label="Customer scans" value={scans} hint="Every check of a pack's QR code" />
        <Stat label="Reviews and messages" value={reviews + messages} hint={`${reviews} reviews, ${messages} messages`} href="/admin/messages" />
      </Group>

      <section className="card overflow-x-auto p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold text-leaf-800">Latest orders</h2>
          <Link href="/admin/orders" className="text-sm font-semibold text-leaf-700 underline">All orders</Link>
        </div>
        {!latest?.length ? (
          <p className="text-ink/60">No orders yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <tbody>
              {latest.map((o) => (
                <tr key={o.id} className="border-t border-kraft-200">
                  <td className="py-2 pr-3 font-mono font-bold">
                    <Link href={`/admin/orders?q=${o.id.slice(0, 8)}`} className="hover:underline">#{o.id.slice(0, 8).toUpperCase()}</Link>
                  </td>
                  <td className="pr-3">{o.name}</td>
                  <td className="pr-3 capitalize">{o.status}</td>
                  <td className="pr-3">{{ cod: "cash", awaiting_verification: "receipt to check", verified: "paid", rejected: "receipt rejected" }[o.payment_status]}</td>
                  <td className="text-end font-bold">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card overflow-x-auto p-5">
        <h2 className="mb-3 text-xl font-bold text-leaf-800">Per product</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-ink/70">
            <tr><th className="py-2 pr-3">Product</th><th className="pr-3">Packs ordered</th><th className="pr-3">Packs delivered</th><th className="pr-3">QR codes made</th><th className="pr-3">QR codes sold</th><th>Packs checked by customers</th></tr>
          </thead>
          <tbody>
            {(products || []).map((p) => (
              <tr key={p.id} className="border-t border-kraft-200">
                <td className="py-2 pr-3 font-semibold">{p.name?.en}</td>
                <td className="font-bold text-leaf-700">{s.units[p.id]?.ordered ?? 0}</td>
                <td className="font-bold text-leaf-700">{s.units[p.id]?.delivered ?? 0}</td>
                <td>{codesOf[p.id]?.total_codes ?? 0}</td>
                <td>{codesOf[p.id]?.sold ?? 0}</td>
                <td>{codesOf[p.id]?.verified ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-ink/60">Cancelled orders are not counted in packs or money.</p>
      </section>
    </div>
  );
}
