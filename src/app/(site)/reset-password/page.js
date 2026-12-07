import Link from "next/link";
import { getI18n } from "@/lib/locale";
import { getSession } from "@/lib/auth";
import { NewPasswordForm, HashSession } from "@/components/PasswordResetForms";

export const metadata = { title: "Set a new password", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ResetPasswordPage() {
  const { t } = await getI18n();
  const { user } = await getSession();
  return (
    <section className="leaf-pattern py-16">
      <div className="card mx-auto max-w-md p-8">
        <h1 className="mb-6 text-center font-display text-3xl font-black text-leaf-800">{t.reset.newTitle}</h1>
        {user ? (
          <>
            <p className="mb-4 text-center text-sm text-ink/60" dir="ltr">{user.email}</p>
            <NewPasswordForm t={t.reset} />
          </>
        ) : (
          <HashSession>
            <p className="text-center">
              {t.reset.expired}{" "}
              <Link href="/forgot-password" className="font-semibold text-leaf-700 underline">{t.reset.send}</Link>
            </p>
          </HashSession>
        )}
      </div>
    </section>
  );
}
