import { getI18n } from "@/lib/locale";
import VerifyPanel from "@/components/VerifyPanel";
import { extractCode } from "@/lib/codes";
import { verifyCode } from "@/app/actions/verify";

export const metadata = { title: "Verify Product", robots: { index: false } };

// The QR code printed on each pack opens this page: /verify/<CODE>
export default async function VerifyCodePage({ params }) {
  const { code } = await params;
  const { t, locale } = await getI18n();
  const clean = extractCode(code) || "";
  const result = await verifyCode(code);
  return (
    <section className="py-14">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <h1 className="text-center font-display text-4xl sm:text-5xl text-leaf-800">{t.verify.title}</h1>
        <div className="card mt-8 p-6">
          <VerifyPanel locale={locale} labels={t.verify} initialCode={clean} initialResult={result} />
        </div>
      </div>
    </section>
  );
}
