"use client";
import { useActionState } from "react";
import Link from "next/link";
import { login, signup } from "@/app/actions/auth";

const MESSAGES = {
  not_ready: "Accounts open soon (database not connected yet).",
  too_many: "Too many attempts. Please wait a few minutes.",
  signup_failed: "Could not create the account. This email may already be registered.",
};

export default function AuthForm({ mode, t, next = "/account" }) {
  const [state, action, pending] = useActionState(mode === "login" ? login : signup, null);

  if (state?.checkEmail) {
    return <p className="rounded-2xl bg-leaf-50 p-5 font-semibold text-leaf-700" role="status">{t.checkEmail}</p>;
  }

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      {mode === "signup" && (
        <label className="grid gap-1 text-sm font-semibold">
          {t.name}
          <input className="input" name="name" required minLength={2} maxLength={120} autoComplete="name" />
        </label>
      )}
      <label className="grid gap-1 text-sm font-semibold">
        {t.email}
        <input className="input" type="email" name="email" required maxLength={200} autoComplete="email" dir="ltr" />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        {t.password}
        <input
          className="input"
          type="password"
          name="password"
          required
          minLength={8}
          maxLength={200}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          dir="ltr"
        />
      </label>
      {mode === "login" && t.forgot && (
        <Link href="/forgot-password" className="-mt-2 text-end text-sm font-semibold text-leaf-700 underline">{t.forgot}</Link>
      )}
      {state?.error && (
        <p className="text-sm font-semibold text-red-700" role="alert">
          {state.error === "invalid" ? t.error : MESSAGES[state.error]}
        </p>
      )}
      <button className="btn-gold" disabled={pending}>{mode === "login" ? t.login : t.signup}</button>
      <p className="text-center text-sm text-ink/70">
        {mode === "login" ? t.noAccount : t.haveAccount}{" "}
        <Link className="font-semibold text-leaf-700 underline" href={mode === "login" ? "/signup" : "/login"}>
          {mode === "login" ? t.signup : t.login}
        </Link>
      </p>
    </form>
  );
}
