import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import PrintButton from "@/components/admin/PrintButton";
import AutoPrint from "@/components/admin/AutoPrint";

export const metadata = { title: "Order slip" };
export const dynamic = "force-dynamic";

const PAY = { cod: "Cash on delivery", awaiting_verification: "Advance payment — receipt to check", verified: "Paid in advance (verified)", rejected: "Payment rejected" };
const ZONES = { pickup: "Pick-up from center", local: "Delivery — same city", other: "Delivery — other city (courier)" };

export default async function OrderSlip({ params }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: o }, settings] = await Promise.all([supabase.from("orders").select("*").eq("id", id).maybeSingle(), getSettings()]);
  if (!o) notFound();

  const no = o.id.slice(0, 8).toUpperCase();
  const items = Array.isArray(o.items) ? o.items : [];
  const toPay = o.payment_status === "verified" ? 0 : o.total;

  return (
    <div className="slip mx-auto max-w-[720px] bg-white p-6 text-[15px] text-black print:max-w-none print:p-0">
      <AutoPrint />
      <style>{`@page { size: auto; margin: 10mm; } @media print { body { background: #fff !important; } }`}</style>

      <div className="mb-4 flex gap-3 print:hidden">
        <PrintButton />
        <Link href="/admin/orders" className="btn-ghost text-leaf-800">Back to orders</Link>
      </div>

      <header className="flex items-center justify-between gap-4 border-b-2 border-black pb-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- printed slip */}
        <img src={settings.logo || "/brand/logo.png"} alt="Asaaz Herbal" className="h-16 w-auto" />
        <div className="text-end">
          <p className="text-xl font-bold">ORDER #{no}</p>
          <p>{new Date(o.created_at).toLocaleString("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" })}</p>
          <p className="text-sm">{(settings.phones || []).join(" · ")}</p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-4 border-b border-black py-3">
        <div>
          <p className="text-xs font-bold uppercase">Customer</p>
          <p className="text-lg font-bold">{o.name}</p>
          <p className="text-lg" dir="ltr">{o.phone}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase">{ZONES[o.zone] || "Delivery"}</p>
          {o.address && <p className="whitespace-pre-line">{o.address}</p>}
          {o.city && <p className="font-bold">{o.city}</p>}
        </div>
      </section>

      <table className="my-3 w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-black">
            <th className="py-1">Item</th>
            <th className="py-1 text-center">Qty</th>
            <th className="py-1 text-end">Price</th>
            <th className="py-1 text-end">Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, i) => (
            <tr key={i} className="border-b border-gray-300">
              <td className="py-1">{it.name?.en || it.slug}{it.option ? ` (${it.option})` : ""}</td>
              <td className="py-1 text-center">{it.quantity}</td>
              <td className="py-1 text-end">{formatPrice(it.price)}</td>
              <td className="py-1 text-end">{formatPrice(it.line_total)}</td>
            </tr>
          ))}
        </tbody>
        {o.total !== null && (
          <tfoot>
            <tr><td colSpan={3} className="pt-2 text-end">Subtotal</td><td className="pt-2 text-end">{formatPrice(o.subtotal)}</td></tr>
            <tr><td colSpan={3} className="text-end">Delivery</td><td className="text-end">{Number(o.shipping) ? formatPrice(o.shipping) : "Free"}</td></tr>
            <tr className="text-lg font-bold"><td colSpan={3} className="text-end">Total</td><td className="text-end">{formatPrice(o.total)}</td></tr>
          </tfoot>
        )}
      </table>

      <section className="flex flex-wrap items-center justify-between gap-3 border-y-2 border-black py-3">
        <p><span className="text-xs font-bold uppercase">Payment: </span>{PAY[o.payment_status] || o.payment_method}</p>
        {o.total !== null && (
          <p className="text-xl font-bold">{toPay ? `COLLECT: ${formatPrice(toPay)}` : "PAID — collect nothing"}</p>
        )}
      </section>

      {o.note && <p className="mt-3"><span className="text-xs font-bold uppercase">Note: </span>{o.note}</p>}
      <p className="mt-6 text-center text-sm">Thank you for choosing Asaaz Herbal — Hakeem Saleem</p>
    </div>
  );
}
