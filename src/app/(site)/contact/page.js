import { getI18n } from "@/lib/locale";
import { getSettings } from "@/lib/data";
import { tr } from "@/lib/i18n";
import Icon from "@/components/Icon";
import ContactForm from "@/components/shop/ContactForm";

export const metadata = { title: "Contact & WhatsApp Orders", description: "Call, WhatsApp or message Hakeem Saleem at Asaaz Herbal to order or ask about Fast Smarting Capsules and Qahwa.", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const { t, locale } = await getI18n();
  const settings = await getSettings();
  return (
    <section className="py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <h1 className="text-center font-display text-4xl sm:text-5xl text-leaf-800">{t.contact.title}</h1>
        <p className="mt-2 text-center text-ink/70">{tr(settings.owner, locale)} · {settings.brand}. {t.footer.nationwide}.</p>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="grid content-start gap-4">
            {settings.phones?.map((p) => (
              <a key={p} href={`tel:${p.replace(/[^\d+]/g, "")}`} className="card flex items-center gap-4 p-5 hover:border-gold-400">
                <span className="grid h-12 w-12 place-items-center rounded-lg bg-leaf-600 text-white"><Icon name="phone" /></span>
                <span>
                  <span className="block text-sm text-ink/60">{t.contact.call}</span>
                  <span className="text-xl font-bold" dir="ltr">{p}</span>
                </span>
              </a>
            ))}
            <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" className="card flex items-center gap-4 p-5 hover:border-gold-400">
              <span className="grid h-12 w-12 place-items-center rounded-lg bg-[#25D366] text-white"><Icon name="whatsapp" /></span>
              <span>
                <span className="block text-sm text-ink/60">{t.contact.whatsapp}</span>
                <span className="text-xl font-bold" dir="ltr">+{settings.whatsapp}</span>
              </span>
            </a>
            {settings.email && (
              <a href={`mailto:${settings.email}`} className="card flex items-center gap-4 p-5 hover:border-gold-400">
                <span className="grid h-12 w-12 place-items-center rounded-lg bg-gold-400 text-gold-900"><Icon name="box" /></span>
                <span className="min-w-0">
                  <span className="block text-sm text-ink/60">Email</span>
                  <span className="block truncate text-lg font-bold" dir="ltr">{settings.email}</span>
                </span>
              </a>
            )}
            {settings.instagram && (
              <a href={`https://instagram.com/${settings.instagram.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer" className="card flex items-center gap-4 p-5 hover:border-gold-400">
                <span className="grid h-12 w-12 place-items-center rounded-lg bg-plum-500 text-white"><Icon name="heart" /></span>
                <span className="text-lg font-bold" dir="ltr">@{settings.instagram.replace(/^@/, "")}</span>
              </a>
            )}
          </div>

          <div className="card p-6">
            <h2 className="mb-4 text-2xl font-bold text-leaf-800">{t.contactForm.title}</h2>
            <ContactForm t={t.contactForm} />
          </div>
        </div>

        {(settings.address || settings.mapQuery) && (
          <section className="card mt-6 overflow-hidden">
            <div className="p-5">
              <h2 className="text-xl font-bold text-leaf-800">{t.contactForm.visit}</h2>
              {settings.address && <p className="mt-1 text-ink/75">{settings.address}</p>}
            </div>
            {settings.mapQuery && (
              <iframe
                title="Map"
                src={`https://www.google.com/maps?q=${encodeURIComponent(settings.mapQuery)}&output=embed`}
                className="h-80 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </section>
        )}
      </div>
    </section>
  );
}
