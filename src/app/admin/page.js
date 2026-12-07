import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

function Stat({ label, value, href }) {
  const body = (
    <div className="card p-5">
      <p className="text-sm text-ink/60">{label}</p>
      <p className="mt-1 text-3xl font-black text-leaf-800">{value ?? 0}</p>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export default async function AdminDashboard() {
  await requireAdmin();
  const supabase = await createClient();
  const count = (q) => q.then((r) => r.count ?? 0);
  const [products, codes, sold, verifications, newOrders, receipts, inStock, messages, { data: delivered }, { data: latest }, { data: stats }, { data: names }] = await Promise.all([
    count(supabase.from("products").select("id", { count: "exact", head: true })),
    count(supabase.from("product_codes").select("id", { count: "exact", head: true })),
    count(supabase.from("product_codes").select("id", { count: "exact", head: true }).eq("status", "sold")),
    count(supabase.from("verifications").select("id", { count: "exact", head: true })),
    count(supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "new")),
    count(supabase.from("orders").select("id", { count: "exact", head: true }).eq("payment_status", "awaiting_verification")),
    count(supabase.from("products").select("id", { count: "exact", head: true }).eq("sold_out", false).eq("is_published", true)),
    count(supabase.from("messages").select("id", { count: "exact", head: true })),
    supabase.from("orders").select("total").eq("status", "delivered").limit(5000),
    supabase.from("orders").select("id, name, total, status, payment_status, created_at").order("created_at", { ascending: false }).limit(6),
    supabase.from("product_stats").select("*"),
    supabase.from("products").select("id, name"),
  ]);
  const nameOf = Object.fromEntries((names || []).map((p) => [p.id, p.name?.en]));
  const revenue = (delivered || []).reduce((n, o) => n + Number(o.total || 0), 0);

  return (
    <div className="grid gap-8">
      <h1 className="text-3xl font-black text-leaf-800">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat label="Pending orders" value={newOrders} href="/admin/orders?status=new" />
        <Stat label="Receipts to check" value={receipts} href="/admin/orders?pay=awaiting_verification" />
        <Stat label="Products in stock" value={inStock} href="/admin/products" />
        <Stat label="Revenue (delivered)" value={formatPrice(revenue) || "Rs 0"} href="/admin/orders?status=delivered" />
        <Stat label="Messages" value={messages} href="/admin/messages" />
        <Stat label="Products" value={products} href="/admin/products" />
        <Stat label="QR codes made" value={codes} href="/admin/codes" />
        <Stat label="Packs sold" value={sold} href="/admin/codes" />
        <Stat label="Customer scans" value={verifications} />
      </div>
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
                  <td className="py-2 font-mono font-bold">#{o.id.slice(0, 8).toUpperCase()}</td>
                  <td>{o.name}</td>
                  <td className="capitalize">{o.status}</td>
                  <td>{o.payment_status.replace(/_/g, " ")}</td>
                  <td className="text-end font-bold">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <section className="card overflow-x-auto p-5">
        <h2 className="mb-3 text-xl font-bold text-leaf-800">Sold per product</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-ink/60">
            <tr><th className="py-2">Product</th><th>Codes</th><th>Sold</th><th>Verified by customers</th><th>In stock (unsold codes)</th></tr>
          </thead>
          <tbody>
            {(stats || []).map((s) => (
              <tr key={s.product_id} className="border-t border-kraft-200">
                <td className="py-2 font-semibold">{nameOf[s.product_id]}</td>
                <td>{s.total_codes}</td>
                <td className="font-bold text-leaf-700">{s.sold}</td>
                <td>{s.verified}</td>
                <td>{s.total_codes - s.sold}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
