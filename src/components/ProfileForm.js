"use client";
import { useActionState } from "react";
import { updateProfile } from "@/app/actions/auth";
import SubmitButton from "@/components/SubmitButton";

export default function ProfileForm({ profile, t, labels }) {
  const [state, action] = useActionState(updateProfile, null);
  return (
    <form action={action} className="grid gap-3">
      <label className="grid gap-1 text-sm font-semibold">
        {labels.name}
        <input className="input" name="full_name" defaultValue={profile?.full_name || ""} required minLength={2} maxLength={120} />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        {labels.phone}
        <input className="input" name="phone" defaultValue={profile?.phone || ""} maxLength={30} inputMode="tel" dir="ltr" />
      </label>
      {state?.saved && <p className="text-sm font-semibold text-leaf-700">{t.saved}</p>}
      {state?.error && <p className="text-sm font-semibold text-red-700">!</p>}
      <SubmitButton className="btn-green">{t.save}</SubmitButton>
    </form>
  );
}
