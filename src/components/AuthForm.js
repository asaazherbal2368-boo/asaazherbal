"use client";
import { useActionState } from "react";
import Link from "next/link";
import { login, resendConfirmation, signup } from "@/app/actions/auth";
import PasswordInput from "@/components/PasswordInput";
import SubmitButton from "@/components/SubmitButton";
import Icon from "@/components/Icon";

function Resend({ email, t }) {
  const [state, action] = useActionState(resendConfirmation, null);
  return (
    <form action={action} className="grid gap-2">
      <input type="hidden" name="email" value={email} />
      {state?.sent && <p className="text-sm font-semibold text-leaf-700" role="status">{t.resent}</p>}
      {state?.error && <p className="text-sm font-semibold text-red-700" role="alert">{t.resendWait}</p>}
      <SubmitButton className="btn-ghost w-full justify-center text-leaf-800">{t.resend}</SubmitButton>
    </form>
  );
}

/** Shown after signup: the account works once the link in the email is opened. */
function CheckEmail({ email, t }) {
  return (
    <div className="grid gap-5 text-center" role="status">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-leaf-50 text-leaf-700"><Icon name="mail" className="h-8 w-8" /></span>
      <h1 className="font-display text-3xl text-leaf-800">{t.sentTitle}</h1>
      <div>
        <p className="text-ink/75">{t.sentTo}</p>
        <p className="mt-1 break-all text-lg font-bold" dir="ltr">{email}</p>
      </div>
      <p className="text-ink/75">{t.sentNext}</p>
      <Link href="/login" className="btn-gold justify-center">{t.login}</Link>
      <Resend email={email} t={t} />
      <p className="text-sm text-ink/60">{t.sentHelp}</p>
      {/* A plain link: it reloads the page, so the form comes back empty */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/signup" className="text-sm font-semibold text-leaf-700 underline">{t.wrongEmail}</a>
    </div>
  );
}

export default function AuthForm({ mode, t, next = "/account" }) {
  const [state, action] = useActionState(mode === "login" ? login : signup, null);

  if (state?.checkEmail) {
    return <CheckEmail email={state.checkEmail} t={t} />;
  }

  return (
    <>
    {mode === "signup" && <h1 className="mb-6 text-center font-display text-3xl text-leaf-800">{t.signup}</h1>}
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      {mode === "signup" && (
        <label className="grid gap-1 text-sm font-semibold">
          {t.name}
          <input className="input" name="name" defaultValue={state?.name} required minLength={2} maxLength={120} autoComplete="name" />
        </label>
      )}
      <label className="grid gap-1 text-sm font-semibold">
        {t.email}
        <input className="input" type="email" name="email" defaultValue={state?.email} required maxLength={200} autoComplete="email" dir="ltr" />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        {t.password}
        <PasswordInput
          show={t.showPassword}
          hide={t.hidePassword}
          name="password"
          required
          minLength={8}
          maxLength={200}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
      </label>
      {mode === "login" && t.forgot && (
        <Link href="/forgot-password" className="-mt-2 text-end text-sm font-semibold text-leaf-700 underline">{t.forgot}</Link>
      )}
      {state?.error && (
        <p className="text-sm font-semibold text-red-700" role="alert">
          {{ unconfirmed: t.unconfirmed, too_many: t.tooMany, signup_failed: t.signupFailed, typo: t.typo }[state.error] || t.error}
        </p>
      )}
      <SubmitButton>{mode === "login" ? t.login : t.signup}</SubmitButton>
      <p className="text-center text-sm text-ink/70">
        {mode === "login" ? t.noAccount : t.haveAccount}{" "}
        <Link className="font-semibold text-leaf-700 underline" href={mode === "login" ? "/signup" : "/login"}>
          {mode === "login" ? t.signup : t.login}
        </Link>
      </p>
    </form>
    {state?.error === "unconfirmed" && <div className="mt-4"><Resend email={state.email} t={t} /></div>}
    </>
  );
}
