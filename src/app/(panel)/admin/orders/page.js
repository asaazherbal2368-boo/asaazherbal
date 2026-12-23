import { requireAdmin } from "@/lib/auth";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { deleteOrder, setOrderStatus, setPaymentStatus } from "@/app/actions/admin";
import { formatPrice } from "@/lib/format";
import Link from "next/link";
import { orderStatRows, orderStats } from "@/lib/order-stats";
import ConfirmButton from "@/components/admin/ConfirmButton";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "Orders" };
const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"];
const PAY = { cod: "Cash on delivery", awaiting_verification: "Receipt to check", verified: "Paid (verified)", rejected: "Payment rejected" };
const ZONES = { pickup: "Pick-up", local: "Same city", other: "Other city" };
const RETENTION_DAYS = 30;
const SHOWN = 200;

const badge = {
  new: "bg-gold-100 text-gold-800",
  confirmed: "bg-leaf-50 text-leaf-700",
  shipped: "bg-blue-50 text-blue-800",
  delivered: "bg-leaf-600 text-white",
  cancelled: "bg-red-50 text-red-700",
  cod: "bg-kraft-100 text-ink",
  awaiting_verification: "bg-orange-100 text-orange-800",
  verified: "bg-leaf-600 text-white",
  rejected: "bg-red-700 text-white",
};

/** Days until the 30-day cleanup removes this receipt picture. */
function daysLeftOf(createdAt) {
  return Math.max(0, RETENTION_DAYS - Math.floor((Date.now() - new Date(createdAt).getTime()) / 86_400_000));
}

function waLink(phone, id) {
  let d = String(phone).replace(/\D/g, "");
  if (d.startsWith("0")) d = `92${d.slice(1)}`;
  return `https://wa.me/${d}?text=${encodeURIComponent(`Assalam o Alaikum, this is Asaaz Herbal about your order #${id}.`)}`;
}

export default async function OrdersPage({ searchParams }) {
  await requireAdmin();
  const { status, pay, q } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(q ? 1000 : SHOWN);
  if (STATUSES.includes(status)) query = query.eq("status", status);
  if (PAY[pay]) query = query.eq("payment_status", pay);
  const [{ data, error }, all] = await Promise.all([query, orderStatRows(supabase).catch(() => [])]);
  const { status: byStatus, total } = orderStats(all);
  const byPay = all.reduce((n, o) => ({ ...n, [o.payment_status]: (n[o.payment_status] || 0) + 1 }), { all: total });
  const counts = { ...byStatus, all: total };

  const term = String(q || "").trim().toLowerCase().replace(/^#/, "");
  const digits = term.replace(/\D/g, "");
  const orders = (data || []).filter(
    (o) =>
      !term ||
      o.id.startsWith(term) ||
      String(o.name).toLowerCase().includes(term) ||
      (digits.length >= 4 && String(o.phone).replace(/\D/g, "").includes(digits)),
  ).slice(0, SHOWN);

  // Receipts are in a private bucket: short-lived links, made only for an admin.
  const paths = orders.map((o) => o.payment_proof_path).filter(Boolean);
  const signed = paths.length ? (await createAdminClient().storage.from("payment-proofs").createSignedUrls(paths, 600)).data || [] : [];
  const urlOf = Object.fromEntries(signed.filter((s) => s.signedUrl).map((s) => [s.path, s.signedUrl]));

  const link = (over) => {
    const p = new URLSearchParams({ ...(status ? { status } : {}), ...(pay ? { pay } : {}), ...(q ? { q } : {}), ...over });
    for (const [k, v] of [...p]) if (!v || v === "all") p.delete(k);
    const s = p.toString();
    return `/admin/orders${s ? `?${s}` : ""}`;
  };

  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-bold text-leaf-800">Orders <span className="text-lg text-ink/60">({total})</span></h1>
      <form className="flex flex-wrap gap-2" action="/admin/orders">
        {status && <input type="hidden" name="status" value={status} />}
        {pay && <input type="hidden" name="pay" value={pay} />}
        <input name="q" defaultValue={q || ""} className="input max-w-xs" placeholder="Search name, phone or order no." />
        <button className="btn-green px-5 py-2">Search</button>
      </form>
      <nav className="flex flex-wrap gap-2" aria-label="Order status">
        {["all", ...STATUSES].map((s) => (
          <Link key={s} href={link({ status: s })} className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize ${(status || "all") === s ? "bg-leaf-700 text-white" : "bg-white"}`}>
            {s} ({counts[s]})
          </Link>
        ))}
      </nav>
      <nav className="flex flex-wrap gap-2" aria-label="Payment status">
        {["all", ...Object.keys(PAY)].map((s) => (
          <Link key={s} href={link({ pay: s })} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${(pay || "all") === s ? "bg-gold-500 text-gold-900" : "bg-white"}`}>
            {s === "all" ? "All payments" : PAY[s]} ({byPay[s] || 0})
          </Link>
        ))}
      </nav>

      <div className="grid gap-3">
        {error && (
          <p className="rounded-md bg-red-50 p-4 text-sm font-semibold text-red-700" role="alert">
            Could not load orders: {error.message}. Please log out and log in again.
          </p>
        )}
        {!error && !orders.length && <p className="text-ink/60">No orders{status || pay || q ? " match these filters" : " yet"}.</p>}
        {orders.map((o) => {
          const no = o.id.slice(0, 8).toUpperCase();
          const items = Array.isArray(o.items) ? o.items : [];
          const daysLeft = o.payment_proof_path ? daysLeftOf(o.created_at) : null;
          return (
            <details key={o.id} className="card group overflow-hidden">
              <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 p-4">
                <span className="font-mono font-bold">#{no}</span>
                <span className="font-semibold">{o.name}</span>
                <span className="text-sm text-ink/60">{new Date(o.created_at).toLocaleString("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" })}</span>
                <span className="ms-auto flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${badge[o.payment_status]}`}>{PAY[o.payment_status]}</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${badge[o.status]}`}>{o.status}</span>
                  <span className="font-bold text-leaf-800">{o.total !== null ? formatPrice(o.total) : `× ${o.quantity}`}</span>
                </span>
              </summary>
              <div className="grid gap-5 border-t border-kraft-200 p-4 lg:grid-cols-2">
                <div className="grid gap-3 text-sm">
                  <p>
                    <b>{o.name}</b> · <a className="font-semibold text-leaf-700" href={`tel:${o.phone}`}>{o.phone}</a>
                  </p>
                  <p>{ZONES[o.zone] || "Delivery"}{o.city ? ` · ${o.city}` : ""}</p>
                  {o.address && <p className="text-ink/75">{o.address}</p>}
                  {o.note && <p className="italic text-ink/60">“{o.note}”</p>}
                  <table className="w-full text-left">
                    <tbody>
                      {items.map((it, i) => (
                        <tr key={i} className="border-t border-kraft-200">
                          <td className="py-1">{it.name?.en || it.slug}{it.option ? ` (${it.option})` : ""}</td>
                          <td>× {it.quantity}</td>
                          <td className="text-end">{formatPrice(it.line_total)}</td>
                        </tr>
                      ))}
                      {o.total !== null && (
                        <>
                          <tr className="border-t border-kraft-200"><td colSpan={2}>Subtotal</td><td className="text-end">{formatPrice(o.subtotal)}</td></tr>
                          <tr><td colSpan={2}>Delivery</td><td className="text-end">{formatPrice(o.shipping)}</td></tr>
                          <tr className="font-bold"><td colSpan={2}>Total</td><td className="text-end">{formatPrice(o.total)}</td></tr>
                        </>
                      )}
                    </tbody>
                  </table>
                  <div className="flex flex-wrap gap-2">
                    <a href={`/admin/orders/${o.id}/print`} target="_blank" rel="noopener" className="btn-gold px-4 py-2 text-sm">Print slip</a>
                    <a href={waLink(o.phone, no)} target="_blank" rel="noopener noreferrer" className="btn-green px-4 py-2 text-sm">WhatsApp customer</a>
                    <form action={deleteOrder}>
                      <input type="hidden" name="id" value={o.id} />
                      <ConfirmButton message={`Delete order #${no}${o.payment_proof_path ? " and its receipt" : ""}? This cannot be undone.`} className="rounded-full border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
                        Delete order
                      </ConfirmButton>
                    </form>
                  </div>
                </div>

                <div className="grid content-start gap-4">
                  <form action={setOrderStatus} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={o.id} />
                    <label className="text-sm font-semibold" htmlFor={`st-${o.id}`}>Order status</label>
                    <select id={`st-${o.id}`} name="status" defaultValue={o.status} className="input w-auto py-2">
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <SubmitButton className="btn-green px-4 py-2 text-sm">Save</SubmitButton>
                  </form>

                  {o.payment_method === "transfer" && (
                    <div className="grid gap-3 rounded-lg bg-kraft-100 p-4">
                      <p className="font-bold">Payment receipt</p>
                      {urlOf[o.payment_proof_path] ? (
                        <a href={urlOf[o.payment_proof_path]} target="_blank" rel="noopener noreferrer" className="block w-fit">
                          {/* eslint-disable-next-line @next/next/no-img-element -- short-lived private link */}
                          <img src={urlOf[o.payment_proof_path]} alt={`Receipt for order ${no}`} className="max-h-64 rounded-md border border-kraft-300 bg-white object-contain" />
                          <span className="text-sm font-semibold text-leaf-700 underline">Open full size</span>
                        </a>
                      ) : (
                        <p className="text-sm text-ink/70">{o.payment_proof_path ? "Receipt file not found." : "Receipt picture removed after 30 days."}</p>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <form action={setPaymentStatus}>
                          <input type="hidden" name="id" value={o.id} />
                          <input type="hidden" name="payment_status" value="verified" />
                          <SubmitButton className="btn-green px-4 py-2 text-sm" disabled={o.payment_status === "verified"}>Approve payment</SubmitButton>
                        </form>
                        <form action={setPaymentStatus}>
                          <input type="hidden" name="id" value={o.id} />
                          <input type="hidden" name="payment_status" value="rejected" />
                          <SubmitButton className="rounded-full bg-red-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={o.payment_status === "rejected"}>Reject payment</SubmitButton>
                        </form>
                      </div>
                      {daysLeft !== null && <p className="text-xs text-ink/60">The receipt picture is deleted automatically in {daysLeft} day{daysLeft === 1 ? "" : "s"}.</p>}
                    </div>
                  )}
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
