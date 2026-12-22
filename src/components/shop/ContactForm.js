"use client";
import { useActionState } from "react";
import { sendMessage } from "@/app/actions/orders";
import SubmitButton from "@/components/SubmitButton";

export default function ContactForm({ t }) {
  const [state, action] = useActionState(sendMessage, null);
  if (state?.ok) return <p className="rounded-lg bg-leaf-50 p-5 font-semibold text-leaf-700" role="status">{t.sent}</p>;
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="grid gap-1 text-sm font-semibold sm:col-span-2">
        {t.name} *
        <input className="input" name="name" required minLength={2} maxLength={120} autoComplete="name" />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        {t.phone}
        <input className="input" name="phone" inputMode="tel" pattern="[+\d][\d\s\-]{6,29}" autoComplete="tel" dir="ltr" />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        {t.email}
        <input className="input" name="email" type="email" maxLength={200} autoComplete="email" dir="ltr" />
      </label>
      <label className="grid gap-1 text-sm font-semibold sm:col-span-2">
        {t.message} *
        <textarea className="input min-h-32" name="message" required minLength={3} maxLength={2000} />
      </label>
      {state && !state.ok && <p className="text-sm font-semibold text-red-700 sm:col-span-2" role="alert">{t.error}</p>}
      <SubmitButton className="btn-gold sm:col-span-2">{t.send}</SubmitButton>
    </form>
  );
}
