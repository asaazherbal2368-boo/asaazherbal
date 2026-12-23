import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { extractCode } from "@/lib/codes";
import { setCodeStatus } from "@/app/actions/admin";
import GenerateCodesForm from "@/components/admin/GenerateCodesForm";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "QR Codes" };

export default async function CodesPage({ searchParams }) {
  await requireAdmin();
  const { q } = await searchParams;
  const supabase = await createClient();
  const search = extractCode(q);
  const [{ data: products }, { data: batches }, { data: found }] = await Promise.all([
    supabase.from("products").select("id, name").order("sort"),
    supabase.from("code_batches").select("id, quantity, note, created_at, products(name)").order("created_at", { ascending: false }).limit(50),
    search
      ? supabase.from("product_codes").select("code, status, verify_count, sold_at, first_verified_at, products(name)").eq("code", search).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-bold text-leaf-800">QR Codes</h1>
      <p className="max-w-3xl text-ink/70">
        Each pack gets its own code. Print the sheet and stick one QR on each pack. When a pack is sold, scan it on the
        <Link href="/admin/scan" className="mx-1 font-semibold text-leaf-700 underline">Scan Sale</Link>
        page — or it counts as sold automatically the first time a customer scans it.
      </p>

      <section className="card p-5">
        <GenerateCodesForm products={products || []} />
      </section>

      <section className="card p-5">
        <h2 className="mb-3 text-lg font-bold text-leaf-800">Look up a code</h2>
        <form className="flex gap-2">
          <input name="q" defaultValue={q || ""} className="input max-w-sm font-mono uppercase" placeholder="AZ7K2M9Q4T" />
          <button className="btn-green">Find</button>
        </form>
        {q && !found && <p className="mt-3 text-red-700">Code not found.</p>}
        {found && (
          <div className="mt-4 flex flex-wrap items-center gap-4 rounded-lg bg-kraft-100 p-4">
            <span className="font-mono font-bold">{found.code}</span>
            <span>{found.products?.name?.en}</span>
            <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold">{found.status}</span>
            <span className="text-sm">Customer scans: {found.verify_count}</span>
            {["active", "sold", "blocked"].filter((s) => s !== found.status).map((s) => (
              <form key={s} action={setCodeStatus}>
                <input type="hidden" name="code" value={found.code} />
                <input type="hidden" name="status" value={s} />
                <SubmitButton className="rounded-full border border-leaf-600 px-3 py-1 text-sm font-semibold text-leaf-700">Mark {s}</SubmitButton>
              </form>
            ))}
          </div>
        )}
      </section>

      <section className="card overflow-x-auto p-5">
        <h2 className="mb-3 text-lg font-bold text-leaf-800">Batches</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-ink/60"><tr><th className="py-2">Date</th><th>Product</th><th>Packs</th><th>Note</th><th /></tr></thead>
          <tbody>
            {(batches || []).map((b) => (
              <tr key={b.id} className="border-t border-kraft-200">
                <td className="py-2">{new Date(b.created_at).toLocaleDateString("en-PK", { timeZone: "Asia/Karachi" })}</td>
                <td className="font-semibold">{b.products?.name?.en}</td>
                <td>{b.quantity}</td>
                <td>{b.note}</td>
                <td><Link href={`/admin/codes/print/${b.id}`} target="_blank" className="font-semibold text-leaf-700 underline">Print sheet</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
