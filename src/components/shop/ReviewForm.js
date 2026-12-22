"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { addReview, prepareReviewUpload } from "@/app/actions/reviews";
import SubmitButton from "@/components/SubmitButton";
import { getBrowserClient } from "@/lib/supabase/client";
import { MAX_IMAGES, MAX_VIDEO_BYTES, MAX_VIDEO_SECONDS, REVIEW_BUCKET, VIDEO_TYPES } from "@/lib/review-media";

/** Phone photos are 3-10 MB. This makes them small and also drops the hidden GPS location. */
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.82));
  if (!blob) throw new Error("image");
  return blob;
}

function videoSeconds(file) {
  return new Promise((resolve, reject) => {
    const v = document.createElement("video");
    const url = URL.createObjectURL(file);
    const done = (fn, arg) => { URL.revokeObjectURL(url); fn(arg); };
    v.preload = "metadata";
    v.onloadedmetadata = () => {
      if (Number.isFinite(v.duration)) return done(resolve, v.duration);
      // Some recorded clips only tell their length after a jump to the end.
      v.ondurationchange = () => Number.isFinite(v.duration) && done(resolve, v.duration);
      v.currentTime = 1e7;
    };
    v.onerror = () => done(reject, new Error("video"));
    setTimeout(() => done(reject, new Error("video")), 10_000);
    v.src = url;
  });
}

export default function ReviewForm({ productId, slug, defaultName = "", t }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [images, setImages] = useState([]); // [{ blob, url }]
  const [video, setVideo] = useState(null); // { blob, url }
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  // Free the previews when the form goes away.
  useEffect(() => () => images.forEach((i) => URL.revokeObjectURL(i.url)), [images]);
  useEffect(() => () => video && URL.revokeObjectURL(video.url), [video]);

  if (done) return <p className="rounded-lg bg-leaf-50 p-4 font-semibold text-leaf-700" role="status">{t.thanks}</p>;

  async function pickImages(e) {
    const files = [...e.target.files];
    e.target.value = "";
    setError("");
    if (images.length + files.length > MAX_IMAGES) return setError(t.tooManyImages);
    setChecking(true);
    try {
      const blobs = await Promise.all(files.map(shrink));
      setImages([...images.map((i) => i.blob), ...blobs].map((blob) => ({ blob, url: URL.createObjectURL(blob) })));
    } catch {
      setError(t.badImage);
    } finally {
      setChecking(false);
    }
  }

  async function pickVideo(e) {
    const file = e.target.files[0];
    e.target.value = "";
    setError("");
    if (!file) return;
    if (!VIDEO_TYPES[file.type]) return setError(t.badVideo);
    if (file.size > MAX_VIDEO_BYTES) return setError(t.videoBig);
    setChecking(true);
    try {
      if ((await videoSeconds(file)) > MAX_VIDEO_SECONDS + 0.5) return setError(t.videoLong);
      setVideo({ blob: file, url: URL.createObjectURL(file) });
    } catch {
      setError(t.badVideo);
    } finally {
      setChecking(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const files = [...images.map((i) => i.blob), ...(video ? [video.blob] : [])];
      let paths = [];
      if (files.length) {
        const prep = await prepareReviewUpload(files.map((f) => ({ type: f.type, size: f.size })));
        if (!prep.ok) return setError(t.errors[prep.error] || t.errors.error);
        const bucket = getBrowserClient().storage.from(REVIEW_BUCKET);
        const results = await Promise.all(prep.uploads.map((u, i) => bucket.uploadToSignedUrl(u.path, u.token, files[i], { contentType: files[i].type })));
        if (results.some((r) => r.error)) return setError(t.errors.upload);
        paths = prep.uploads.map((u) => u.path);
      }
      const res = await addReview({ productId, slug, name: String(form.get("name")), comment: String(form.get("comment")), rating, paths });
      if (!res.ok) return setError(t.errors[res.error] || t.errors.error);
      setDone(true);
      router.refresh();
    } catch {
      setError(t.errors.upload);
    } finally {
      setBusy(false);
    }
  }

  const pick = "btn-ghost cursor-pointer px-4 py-2 text-leaf-800 has-focus-visible:outline-3 has-focus-visible:outline-gold-500";
  return (
    <form onSubmit={submit} className="grid gap-4">
      <fieldset>
        <legend className="text-sm font-semibold">{t.rating}</legend>
        <div className="mt-1 flex gap-1" dir="ltr">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} / 5`} aria-pressed={rating === n} className={`h-11 w-10 text-3xl ${n <= rating ? "text-gold-500" : "text-kraft-300"}`}>
              ★
            </button>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-1 text-sm font-semibold">
        {t.yourName}
        <input className="input" name="name" defaultValue={defaultName} required minLength={2} maxLength={60} />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        {t.comment}
        <textarea className="input min-h-24" name="comment" required minLength={3} maxLength={1000} />
      </label>

      <div className="grid gap-2">
        <div className="flex flex-wrap gap-2">
          {images.length < MAX_IMAGES && (
            <label className={pick}>
              {t.addPhotos}
              <input type="file" accept="image/*" multiple className="sr-only" onChange={pickImages} disabled={busy || checking} />
            </label>
          )}
          {!video && (
            <label className={pick}>
              {t.addVideo}
              <input type="file" accept="video/mp4,video/webm,video/quicktime" className="sr-only" onChange={pickVideo} disabled={busy || checking} />
            </label>
          )}
        </div>
        <p className="text-sm text-ink/70">{t.mediaHint}</p>
        {(images.length > 0 || video) && (
          <ul className="flex flex-wrap gap-3">
            {images.map((img, i) => (
              <li key={img.url} className="grid justify-items-center">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img src={img.url} alt="" className="h-20 w-20 rounded-md object-cover" />
                <button type="button" disabled={busy} className="min-h-9 text-sm font-semibold text-red-700 hover:underline" onClick={() => setImages(images.filter((_, j) => j !== i).map(({ blob }) => ({ blob, url: URL.createObjectURL(blob) })))}>{t.removeFile}</button>
              </li>
            ))}
            {video && (
              <li className="grid justify-items-center">
                <video src={video.url} muted playsInline preload="metadata" className="h-20 w-32 rounded-md bg-black object-contain" />
                <button type="button" disabled={busy} className="min-h-9 text-sm font-semibold text-red-700 hover:underline" onClick={() => setVideo(null)}>{t.removeFile}</button>
              </li>
            )}
          </ul>
        )}
      </div>

      {error && <p className="text-sm font-semibold text-red-700" role="alert">{error}</p>}
      <SubmitButton className="btn-green justify-self-start" loading={busy || checking}>{t.send}</SubmitButton>
      {busy && video && <p className="text-sm text-ink/70" role="status">{t.uploading}</p>}
    </form>
  );
}
