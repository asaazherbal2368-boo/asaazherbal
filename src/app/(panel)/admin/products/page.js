import Link from "next/link";
import Image from "next/image";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { deleteProduct, loadStarterProduct, toggleProductFlag } from "@/app/actions/admin";
import { formatPrice } from "@/lib/format";
import ConfirmButton from "@/components/admin/ConfirmButton";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "Products" };

export default async function AdminProducts({ searchParams }) {
  await requireAdmin();
  const { q } = await searchParams;
  const supabase = await createClient();
  const { data: products } = await supabase.from("products").select("id, slug, name, price, images, is_published, sort, featured, sold_out").order("sort").order("created_at");

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-leaf-800">Products <span className="text-lg text-ink/50">({products?.length || 0}/15)</span></h1>
        <div className="flex gap-2">
          {!products?.length && (
            <form action={loadStarterProduct}>
              <SubmitButton className="btn-ghost text-leaf-800">Load starter product</SubmitButton>
            </form>
          )}
          <Link href="/admin/products/new" className="btn-gold">+ Add product</Link>
        </div>
      </div>
      <form action="/admin/products" className="flex gap-2">
        <input name="q" defaultValue={q || ""} className="input max-w-xs" placeholder="Search products" />
        <button className="btn-green px-5 py-2">Search</button>
      </form>
      <div className="grid gap-3">
        {(products || []).filter((p) => !q || `${p.name?.en} ${p.name?.ur} ${p.slug}`.toLowerCase().includes(String(q).toLowerCase())).map((p) => (
          <div key={p.id} className="card flex flex-wrap items-center gap-4 p-4">
            <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-kraft-100">
              {p.images?.[0] && <Image src={p.images[0]} alt="" fill sizes="64px" unoptimized={p.images[0].endsWith(".svg")} className={p.images[0].endsWith(".svg") ? "object-contain p-1" : "object-cover"} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{p.name?.en}</p>
              <p className="text-sm text-ink/60">/{p.slug} · {formatPrice(p.price) || "No price"} · {p.is_published ? "Published" : "Hidden"}</p>
            </div>
            {[
              ["sold_out", p.sold_out, p.sold_out ? "Sold out" : "In stock", p.sold_out ? "bg-red-700 text-white" : "bg-leaf-50 text-leaf-700"],
              ["featured", p.featured, p.featured ? "★ Featured" : "☆ Feature", p.featured ? "bg-gold-400 text-gold-900" : "bg-kraft-100 text-ink"],
            ].map(([flag, on, label, cls]) => (
              <form key={flag} action={toggleProductFlag}>
                <input type="hidden" name="id" value={p.id} />
                <input type="hidden" name="flag" value={flag} />
                <input type="hidden" name="value" value={String(!on)} />
                <SubmitButton className={`rounded-full px-4 py-2 text-sm font-bold ${cls}`} title="Click to switch">{label}</SubmitButton>
              </form>
            ))}
            <Link href={`/products/${p.slug}`} className="text-sm font-semibold text-leaf-700 underline">View</Link>
            <Link href={`/admin/products/${p.id}`} className="btn-green px-4 py-2 text-sm">Edit</Link>
            <form action={deleteProduct}>
              <input type="hidden" name="id" value={p.id} />
              <ConfirmButton message={`Delete "${p.name?.en}"? Its QR codes will be deleted too.`} className="rounded-full border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
                Delete
              </ConfirmButton>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
