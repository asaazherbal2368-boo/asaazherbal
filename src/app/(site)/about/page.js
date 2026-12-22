import Image from "next/image";
import { getI18n } from "@/lib/locale";
import Icon from "@/components/Icon";

export const metadata = { title: "About Hakeem Saleem", description: "Asaaz Herbal is the weight loss center of Hakeem Saleem, maker of Fast Smarting Capsules and Slimming Qahwa in Pakistan.", alternates: { canonical: "/about" } };

export default async function AboutPage() {
  const { t } = await getI18n();
  const icons = ["leaf", "shield", "heart", "star"];
  return (
    <section className="py-14">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl text-leaf-800">{t.about.title}</h1>
          <p className="mt-5 text-lg text-ink/80">{t.about.body}</p>
          <ul className="mt-8 grid grid-cols-2 gap-4">
            {t.trust.map((label, i) => (
              <li key={label} className="flex items-center gap-3 border-t border-kraft-200 py-4 font-semibold text-leaf-800">
                <Icon name={icons[i]} className="h-5 w-5 text-leaf-600" />
                {label}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-lg">
          <Image src="/photos/tin-qahwa.webp" alt="Fast Smarting Capsule heart tin with slimming qahwa" fill sizes="(max-width: 1024px) 100vw, 450px" className="object-cover" />
        </div>
      </div>
      <figure className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
        <div className="relative aspect-[16/9] overflow-hidden rounded-lg">
          <Image src="/photos/ingredients.webp" alt="Natural ingredients: lemongrass, moringa, fennel, cinnamon, carom, mustard seeds and honey" fill sizes="(max-width: 1200px) 100vw, 1150px" className="object-cover" />
        </div>
        <figcaption className="mt-3 text-center text-sm text-ink/60">{t.product.ingredients}</figcaption>
      </figure>
    </section>
  );
}
