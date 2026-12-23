import { redirect } from "next/navigation";
import { getI18n } from "@/lib/locale";
import { getSession } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Login", robots: { index: false } };

export default async function LoginPage({ searchParams }) {
  const { next, confirmed, expired } = await searchParams;
  const { t } = await getI18n();
  const { user, profile } = await getSession();
  const safe = typeof next === "string" && /^\/(?![\/\\])/.test(next) ? next : "/account";
  if (user && profile?.role !== "admin") redirect(safe);
  return (
    <section className="px-4 py-16">
      <div className="card mx-auto max-w-md p-8">
        <h1 className="mb-6 text-center font-display text-3xl text-leaf-800">{t.auth.login}</h1>
        {confirmed && <p className="mb-5 rounded-lg bg-leaf-50 p-4 font-semibold text-leaf-700" role="status">{t.authX.confirmed}</p>}
        {expired && <p className="mb-5 rounded-lg bg-gold-50 p-4 font-semibold text-gold-900" role="alert">{t.authX.linkExpired}</p>}
        <AuthForm mode="login" t={{ ...t.auth, ...t.authX, forgot: t.reset.forgot }} next={safe} />
      </div>
    </section>
  );
}
