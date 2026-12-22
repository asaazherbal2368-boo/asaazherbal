import { redirect } from "next/navigation";
import { getI18n } from "@/lib/locale";
import { getSession } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Create Account", robots: { index: false } };

export default async function SignupPage() {
  const { t } = await getI18n();
  const { user, profile } = await getSession();
  if (user && profile?.role !== "admin") redirect("/account");
  return (
    <section className="px-4 py-16">
      <div className="card mx-auto max-w-md p-8">
        <AuthForm mode="signup" t={{ ...t.auth, ...t.authX }} />
      </div>
    </section>
  );
}
