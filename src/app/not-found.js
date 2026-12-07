import Link from "next/link";
import { getI18n } from "@/lib/locale";
import Icon from "@/components/Icon";

export const metadata = { title: "Page not found", robots: { index: false } };

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <main className="leaf-pattern grid min-h-screen place-items-center px-4 py-20 text-center">
      <div className="card max-w-md p-10">
        <p className="font-display text-7xl font-black text-gold-600">404</p>
        <h1 className="mt-2 text-2xl font-black text-leaf-800">{t.notFound.title}</h1>
        <p className="mt-3 text-ink/70">{t.notFound.body}</p>
        <Link href="/" className="btn-gold mt-6 inline-flex"><Icon name="leaf" className="h-5 w-5" /> {t.notFound.home}</Link>
      </div>
    </main>
  );
}
