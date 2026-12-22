"use client";
import Image from "next/image";
import { useState, useTransition } from "react";
import { saveProduct } from "@/app/actions/admin";
import MediaUploader from "./MediaUploader";
import ClipVideo from "../ClipVideo";
import SubmitButton from "@/components/SubmitButton";

const LANGS = [
  { k: "en", label: "English", dir: "ltr" },
  { k: "ur", label: "اردو", dir: "rtl" },
  { k: "ar", label: "العربية", dir: "rtl" },
];
const ML_FIELDS = [
  { k: "name", label: "Name", rows: 1 },
  { k: "tagline", label: "Short line", rows: 1 },
  { k: "description", label: "Description", rows: 5 },
  { k: "ingredients", label: "Ingredients", rows: 4 },
  { k: "usage", label: "Directions for use", rows: 4 },
];
const emptyML = () => ({ en: "", ur: "", ar: "" });

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

export default function ProductForm({ product }) {
  const [lang, setLang] = useState("en");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [p, setP] = useState(() => ({
    slug: product?.slug || "",
    name: { ...emptyML(), ...product?.name },
    tagline: { ...emptyML(), ...product?.tagline },
    description: { ...emptyML(), ...product?.description },
    ingredients: { ...emptyML(), ...product?.ingredients },
    usage: { ...emptyML(), ...product?.usage },
    price: product?.price ?? "",
    compare_price: product?.compare_price ?? "",
    images: product?.images || [],
    video_url: product?.video_url || "",
    video_start: product?.video_start ?? "",
    video_end: product?.video_end ?? "",
    net_weight: product?.net_weight || "",
    is_published: product?.is_published ?? true,
    featured: product?.featured ?? false,
    sold_out: product?.sold_out ?? false,
    options: (product?.options || []).join("\n"),
    sort: product?.sort ?? 0,
  }));

  const set = (k, v) => setP((o) => ({ ...o, [k]: v }));
  const setML = (k, l, v) => setP((o) => ({ ...o, [k]: { ...o[k], [l]: v } }));
  const move = (i, d) =>
    setP((o) => {
      const imgs = [...o.images];
      const j = i + d;
      if (j < 0 || j >= imgs.length) return o;
      [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
      return { ...o, images: imgs };
    });

  function submit(e) {
    e.preventDefault();
    setError("");
    start(async () => {
      const res = await saveProduct(product?.id || null, {
        ...p,
        video_url: p.video_url || null,
        net_weight: p.net_weight || null,
        options: p.options.split("\n").map((s) => s.trim()).filter(Boolean),
      });
      if (res?.error) setError(res.error);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6">
      <section className="card grid gap-4 p-5">
        <div className="flex flex-wrap gap-2" role="tablist">
          {LANGS.map((l) => (
            <button
              key={l.k}
              type="button"
              role="tab"
              aria-selected={lang === l.k}
              onClick={() => setLang(l.k)}
              className={`rounded-full px-4 py-1.5 font-semibold ${lang === l.k ? "bg-leaf-700 text-white" : "bg-kraft-100 text-ink"}`}
            >
              {l.label} {!p.name[l.k] && l.k !== "en" ? "•" : ""}
            </button>
          ))}
        </div>
        {ML_FIELDS.map((f) => {
          const L = LANGS.find((x) => x.k === lang);
          const common = {
            className: "input",
            dir: L.dir,
            value: p[f.k][lang],
            onChange: (e) => {
              setML(f.k, lang, e.target.value);
              if (f.k === "name" && lang === "en" && !product) set("slug", slugify(e.target.value));
            },
          };
          return (
            <label key={f.k} className="grid gap-1 text-sm font-semibold">
              {f.label} ({L.label}){f.k === "name" && lang === "en" ? " *" : ""}
              {f.rows > 1 ? <textarea rows={f.rows} {...common} /> : <input {...common} />}
            </label>
          );
        })}
        <p className="text-xs text-ink/60">Tip: put each step or ingredient group on its own line.</p>
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
        <label className="grid gap-1 text-sm font-semibold">
          Web address (slug)
          <input className="input" value={p.slug} onChange={(e) => set("slug", slugify(e.target.value))} required pattern="[a-z0-9\-]{2,80}" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Price (Rs) — leave empty to show “Contact for price”
          <input className="input" type="number" min="0" step="1" value={p.price} onChange={(e) => set("price", e.target.value)} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Old price (Rs, shown crossed out)
          <input className="input" type="number" min="0" step="1" value={p.compare_price} onChange={(e) => set("compare_price", e.target.value)} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Net weight
          <input className="input" value={p.net_weight} onChange={(e) => set("net_weight", e.target.value)} maxLength={40} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Order on page
          <input className="input" type="number" min="0" value={p.sort} onChange={(e) => set("sort", e.target.value)} />
        </label>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-leaf-600" checked={p.is_published} onChange={(e) => set("is_published", e.target.checked)} />
          Show on website
        </label>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-leaf-600" checked={p.featured} onChange={(e) => set("featured", e.target.checked)} />
          Featured (shown first on the home page)
        </label>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-red-600" checked={p.sold_out} onChange={(e) => set("sold_out", e.target.checked)} />
          Sold out
        </label>
        <label className="grid gap-1 text-sm font-semibold sm:col-span-2 lg:col-span-3">
          Options the customer must choose (one per line, e.g. sizes or pack types). Leave empty if none.
          <textarea className="input" rows={3} value={p.options} onChange={(e) => set("options", e.target.value)} />
        </label>
      </section>

      <section className="card grid gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-leaf-800">Images (first one is the main image)</h2>
          <MediaUploader
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            label="Upload images to Google Drive"
            onUploaded={(url) => setP((o) => ({ ...o, images: [...o.images, url] }))}
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {p.images.map((src, i) => (
            <div key={src + i} className="rounded-lg border border-kraft-200 bg-white p-2">
              <div className="relative aspect-square">
                <Image src={src} alt="" fill sizes="160px" unoptimized className="object-contain" />
              </div>
              <div className="mt-2 flex justify-between text-sm">
                <button type="button" onClick={() => move(i, -1)} aria-label="Move left">◀</button>
                <button type="button" onClick={() => set("images", p.images.filter((_, j) => j !== i))} className="text-red-700">Remove</button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Move right">▶</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card grid gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-leaf-800">Video and clip</h2>
          <MediaUploader accept="video/mp4,video/webm,video/quicktime" label="Upload video to Google Drive" onUploaded={(url) => set("video_url", url)} />
        </div>
        {p.video_url ? (
          <>
            <ClipVideo src={p.video_url} start={p.video_start} end={p.video_end} className="aspect-video w-full max-w-2xl rounded-lg bg-black" />
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="grid gap-1 text-sm font-semibold">
                Clip starts at (seconds)
                <input className="input" type="number" min="0" step="0.5" value={p.video_start} onChange={(e) => set("video_start", e.target.value)} />
              </label>
              <label className="grid gap-1 text-sm font-semibold">
                Clip ends at (seconds, empty = full)
                <input className="input" type="number" min="0" step="0.5" value={p.video_end} onChange={(e) => set("video_end", e.target.value)} />
              </label>
              <button type="button" onClick={() => set("video_url", "")} className="self-end text-sm font-semibold text-red-700">
                Remove video
              </button>
            </div>
          </>
        ) : (
          <p className="text-sm text-ink/60">No video yet.</p>
        )}
      </section>

      {error && <p className="rounded-md bg-red-50 p-3 text-sm font-semibold text-red-800" role="alert">{error}</p>}
      <div className="flex gap-3">
        <SubmitButton loading={pending}>Save product</SubmitButton>
      </div>
    </form>
  );
}
