"use client";
import { useActionState, useState } from "react";
import { addReview } from "@/app/actions/orders";
import SubmitButton from "@/components/SubmitButton";

export default function ReviewForm({ productId, slug, t }) {
  const [state, action] = useActionState(addReview, null);
  const [rating, setRating] = useState(5);
  if (state?.ok) return <p className="rounded-lg bg-leaf-50 p-4 font-semibold text-leaf-700" role="status">{t.thanks}</p>;
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="rating" value={rating} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <fieldset>
        <legend className="text-sm font-semibold">{t.rating}</legend>
        <div className="mt-1 flex gap-1" dir="ltr">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} / 5`} aria-pressed={rating === n} className={`text-3xl ${n <= rating ? "text-gold-500" : "text-kraft-300"}`}>
              ★
            </button>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-1 text-sm font-semibold">
        {t.yourName}
        <input className="input" name="name" required minLength={2} maxLength={60} />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        {t.comment}
        <textarea className="input min-h-24" name="comment" required minLength={3} maxLength={1000} />
      </label>
      {state && !state.ok && <p className="text-sm font-semibold text-red-700" role="alert">{t.reviewError}</p>}
      <SubmitButton className="btn-green justify-self-start">{t.send}</SubmitButton>
    </form>
  );
}
