import { getI18n } from "@/lib/locale";
import { ForgotForm } from "@/components/PasswordResetForms";

export const metadata = { title: "Reset password", robots: { index: false } };

export default async function ForgotPasswordPage({ searchParams }) {
  const { expired } = await searchParams;
  const { t } = await getI18n();
  return (
    <section className="leaf-pattern py-16">
      <div className="card mx-auto max-w-md p-8">
        <h1 className="mb-3 text-center font-display text-3xl font-black text-leaf-800">{t.reset.title}</h1>
        {expired && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700" role="alert">{t.reset.expired}</p>}
        <p className="mb-6 text-center text-ink/70">{t.reset.intro}</p>
        <ForgotForm t={t.reset} emailLabel={t.auth.email} />
      </div>
    </section>
  );
}
