import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { deleteReview } from "@/app/actions/admin";
import ConfirmButton from "@/components/admin/ConfirmButton";

export const metadata = { title: "Reviews" };

export default async function ReviewsPage({ searchParams }) {
  await requireAdmin();
  const { stars, q } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("reviews").select("id, name, rating, comment, created_at, products(slug, name)").order("created_at", { ascending: false }).limit(300);
  if (/^[1-5]$/.test(stars || "")) query = query.eq("rating", Number(stars));
  const { data } = await query;
  const term = String(q || "").trim().toLowerCase();
  const reviews = (data || []).filter((r) => !term || `${r.name} ${r.comment} ${r.products?.name?.en || ""}`.toLowerCase().includes(term));

  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-black text-leaf-800">Reviews <span className="text-lg text-ink/50">({reviews.length})</span></h1>
      <form className="flex flex-wrap gap-2" action="/admin/reviews">
        <select name="stars" defaultValue={stars || ""} className="input w-auto">
          <option value="">All stars</option>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
        </select>
        <input name="q" defaultValue={q || ""} className="input max-w-xs" placeholder="Search name or text" />
        <button className="btn-green px-5 py-2">Filter</button>
      </form>
      <div className="grid gap-3">
        {!reviews.length && <p className="text-ink/60">No reviews.</p>}
        {reviews.map((r) => (
          <div key={r.id} className="card flex flex-wrap items-start gap-4 p-4">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-3">
                <b>{r.name}</b>
                <span className="text-gold-500">{"★".repeat(r.rating)}<span className="text-kraft-300">{"★".repeat(5 - r.rating)}</span></span>
                <span className="text-xs text-ink/50">{new Date(r.created_at).toLocaleString("en-PK")}</span>
              </p>
              <p className="text-sm text-leaf-700">{r.products?.name?.en}</p>
              <p className="mt-1 whitespace-pre-line text-ink/80">{r.comment}</p>
            </div>
            <form action={deleteReview}>
              <input type="hidden" name="id" value={r.id} />
              <ConfirmButton message="Delete this review?" className="rounded-full border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Delete</ConfirmButton>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
