import { redirect } from "next/navigation";
import { getI18n } from "@/lib/locale";
import { getSession } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Create Account", robots: { index: false } };

export default async function SignupPage() {
  const { t } = await getI18n();
  const { user } = await getSession();
  if (user) redirect("/account");
  return (
    <section className="leaf-pattern py-16">
      <div className="card mx-auto max-w-md p-8">
        <h1 className="mb-6 text-center font-display text-3xl font-black text-leaf-800">{t.auth.signup}</h1>
        <AuthForm mode="signup" t={t.auth} />
      </div>
    </section>
  );
}
