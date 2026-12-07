"use client";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserClient } from "@/lib/supabase/client";
import Link from "next/link";
import { requestPasswordReset, setNewPassword } from "@/app/actions/auth";

export function ForgotForm({ t, emailLabel }) {
  const [state, action, pending] = useActionState(requestPasswordReset, null);
  if (state?.sent) return <p className="rounded-2xl bg-leaf-50 p-5 font-semibold text-leaf-700" role="status">{t.sent}</p>;
  return (
    <form action={action} className="grid gap-4">
      <label className="grid gap-1 text-sm font-semibold">
        {emailLabel}
        <input className="input" type="email" name="email" required maxLength={200} autoComplete="email" dir="ltr" />
      </label>
      {state?.error && <p className="text-sm font-semibold text-red-700" role="alert">{t[state.error] || t.error}</p>}
      <button className="btn-gold" disabled={pending}>{t.send}</button>
      <Link href="/login" className="text-center text-sm font-semibold text-leaf-700 underline">{t.back}</Link>
    </form>
  );
}

export function NewPasswordForm({ t }) {
  const [state, action, pending] = useActionState(setNewPassword, null);
  return (
    <form action={action} className="grid gap-4">
      <label className="grid gap-1 text-sm font-semibold">
        {t.newPassword}
        <input className="input" type="password" name="password" required minLength={8} maxLength={200} autoComplete="new-password" dir="ltr" />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        {t.confirm}
        <input className="input" type="password" name="confirm" required minLength={8} maxLength={200} autoComplete="new-password" dir="ltr" />
      </label>
      {state?.error && (
        <p className="text-sm font-semibold text-red-700" role="alert">
          {t[state.error] || t.error}{" "}
          {state.error === "expired" && <Link href="/forgot-password" className="underline">{t.send}</Link>}
        </p>
      )}
      <button className="btn-gold" disabled={pending}>{t.save}</button>
    </form>
  );
}

/** Reset links sent by the owner/admin tools carry the session in the URL #hash. Sign in with it, then reload the page. */
export function HashSession({ children }) {
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    if (!access_token || !refresh_token) {
      queueMicrotask(() => setFailed(true));
      return;
    }
    getBrowserClient()
      .auth.setSession({ access_token, refresh_token })
      .then(({ error }) => {
        window.history.replaceState(null, "", window.location.pathname);
        if (error) setFailed(true);
        else router.refresh();
      });
  }, [router]);
  return failed ? children : <div className="h-24 animate-pulse rounded-2xl bg-kraft-100" />;
}
