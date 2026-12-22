import { redirect } from "next/navigation";
import { getI18n } from "@/lib/locale";
import { getProducts } from "@/lib/data";
import ShopBrowser from "@/components/shop/ShopBrowser";

export const metadata = { title: "Shop Herbal Capsules & Slimming Qahwa", description: "Buy herbal weight loss capsules and slimming qahwa by Hakeem Saleem. Cash on delivery all over Pakistan.", alternates: { canonical: "/products" } };

export default async function ProductsPage() {
  const { t, locale } = await getI18n();
  const products = await getProducts();
  // One product: open its full page straight away. The list comes back by itself with a second product.
  if (products.length === 1) redirect(`/products/${products[0].slug}`);
  return (
    <section className="py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h1 className="font-display text-4xl sm:text-5xl text-leaf-800">{t.products.title}</h1>
        {products.length === 0 ? (
          <p className="mt-8 text-ink/70">{t.products.none}</p>
        ) : (
          <ShopBrowser products={products} t={{ shop: t.shop, cart: t.cart, products: t.products }} locale={locale} />
        )}
      </div>
    </section>
  );
}
