import { redirect } from "next/navigation";
import { getI18n } from "@/lib/locale";
import { getSession } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Login", robots: { index: false } };

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  const { t } = await getI18n();
  const { user } = await getSession();
  const safe = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  if (user) redirect(safe);
  return (
    <section className="leaf-pattern py-16">
      <div className="card mx-auto max-w-md p-8">
        <h1 className="mb-6 text-center font-display text-3xl font-black text-leaf-800">{t.auth.login}</h1>
        <AuthForm mode="login" t={{ ...t.auth, forgot: t.reset.forgot }} next={safe} />
      </div>
    </section>
  );
}
