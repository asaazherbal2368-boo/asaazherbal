import { getI18n } from "@/lib/locale";
import VerifyPanel from "@/components/VerifyPanel";
import Icon from "@/components/Icon";

export const metadata = { title: "Verify Your Product", description: "Check that your Asaaz Herbal pack is original. Scan the QR code on the pack or type the code printed under it.", alternates: { canonical: "/verify" } };

export default async function VerifyPage() {
  const { t, locale } = await getI18n();
  return (
    <section className="py-14">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-lg bg-gold-400 text-gold-900 shadow-lg">
            <Icon name="qr" className="h-8 w-8" />
          </span>
          <h1 className="mt-4 font-display text-4xl sm:text-5xl text-leaf-800">{t.verify.title}</h1>
          <p className="mt-2 text-ink/70">{t.verify.intro}</p>
        </div>
        <div className="card mt-8 p-6">
          <VerifyPanel locale={locale} labels={t.verify} />
        </div>
      </div>
    </section>
  );
}
