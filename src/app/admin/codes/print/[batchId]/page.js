import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/drive";
import PrintButton from "@/components/admin/PrintButton";

export const metadata = { title: "Print QR codes" };

export default async function PrintBatch({ params }) {
  await requireAdmin();
  const { batchId } = await params;
  if (!/^[0-9a-f-]{36}$/.test(batchId)) notFound();
  const supabase = await createClient();
  const [{ data: batch }, { data: codes }] = await Promise.all([
    supabase.from("code_batches").select("id, quantity, note, created_at, products(name)").eq("id", batchId).maybeSingle(),
    supabase.from("product_codes").select("code").eq("batch_id", batchId).order("created_at").limit(1000),
  ]);
  if (!batch) notFound();

  const base = siteUrl();
  const items = await Promise.all(
    (codes || []).map(async ({ code }) => ({
      code,
      svg: await QRCode.toString(`${base}/verify/${code}`, { type: "svg", errorCorrectionLevel: "M", margin: 1, color: { dark: "#14431f", light: "#ffffff" } }),
    })),
  );

  return (
    <div className="bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-2xl font-black text-leaf-800">{batch.products?.name?.en}</h1>
          <p className="text-sm text-ink/60">{items.length} codes · {batch.note} · Print on A4 sticker paper (5 per row).</p>
        </div>
        <PrintButton />
      </div>
      <div className="grid grid-cols-5 gap-2">
        {items.map((it) => (
          <div key={it.code} className="break-inside-avoid rounded-lg border border-kraft-300 p-2 text-center">
            <div className="mx-auto w-full max-w-[120px]" dangerouslySetInnerHTML={{ __html: it.svg }} />
            <p className="mt-1 font-mono text-[11px] font-bold tracking-wider">{it.code}</p>
            <p className="text-[9px] text-ink/60">Scan to verify · Asaaz Herbal</p>
          </div>
        ))}
      </div>
    </div>
  );
}
