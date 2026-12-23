"use client";
import { useActionState } from "react";
import Link from "next/link";
import { adminLogin } from "@/app/actions/auth";
import { markSeen } from "@/lib/use-lock";
import PasswordInput from "@/components/PasswordInput";
import SubmitButton from "@/components/SubmitButton";

export default function AdminLoginForm({ next }) {
  const [state, action] = useActionState(adminLogin, null);
  return (
    <form action={action} onSubmit={markSeen} className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      <label className="grid gap-1 text-sm font-semibold">
        Email
        <input className="input" type="email" name="email" required maxLength={200} autoComplete="username" />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Password
        <PasswordInput name="password" required minLength={8} maxLength={200} autoComplete="current-password" />
      </label>
      {state?.error && (
        <p className="text-sm font-semibold text-red-700" role="alert">
          {state.error === "too_many" ? "Too many attempts. Please wait a few minutes." : "Email or password is incorrect."}
        </p>
      )}
      <SubmitButton>Login</SubmitButton>
      <Link href="/forgot-password" className="text-center text-sm font-semibold text-leaf-700 underline">Forgot password?</Link>
    </form>
  );
}
