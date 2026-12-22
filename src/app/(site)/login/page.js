import { redirect } from "next/navigation";
import { getI18n } from "@/lib/locale";
import { getSession } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Login", robots: { index: false } };

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  const { t } = await getI18n();
  const { user, profile } = await getSession();
  const safe = typeof next === "string" && /^\/(?![\/\\])/.test(next) ? next : "/account";
  if (user && profile?.role !== "admin") redirect(safe);
  return (
    <section className="px-4 py-16">
      <div className="card mx-auto max-w-md p-8">
        <h1 className="mb-6 text-center font-display text-3xl text-leaf-800">{t.auth.login}</h1>
        <AuthForm mode="login" t={{ ...t.auth, ...t.authX, forgot: t.reset.forgot }} next={safe} />
      </div>
    </section>
  );
}
