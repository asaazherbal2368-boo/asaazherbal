import { Hanken_Grotesk, Marcellus, Noto_Nastaliq_Urdu, Noto_Naskh_Arabic } from "next/font/google";
import "./globals.css";
import { getI18n } from "@/lib/locale";
import SwRegister from "@/components/SwRegister";

const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--nf-body" });
const display = Marcellus({ subsets: ["latin"], weight: "400", variable: "--nf-display" });
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: ["400", "700"], variable: "--nf-urdu" });
const arabic = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: ["400", "700"], variable: "--nf-arabic" });

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Asaaz Herbal | Herbal Capsules & Slimming Qahwa in Pakistan", template: "%s | Asaaz Herbal" },
  description:
    "Herbal capsules and slimming qahwa by Hakeem Saleem. Order online with cash on delivery all over Pakistan.",
  applicationName: "Asaaz Herbal",
  appleWebApp: { capable: true, title: "Asaaz Herbal", statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/apple-touch-icon.png" },
  openGraph: { type: "website", siteName: "Asaaz Herbal", locale: "en_PK", images: [{ url: "/icons/og.jpg", width: 1200, height: 630, alt: "Asaaz Herbal Fast Smarting Capsules Plus Qahwa" }] },
  twitter: { card: "summary_large_image", images: ["/icons/og.jpg"] },
};

export const viewport = {
  themeColor: "#0c2a13",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }) {
  const { locale, dir } = await getI18n();
  return (
    <html
      lang={locale}
      dir={dir}
      className={`${body.variable} ${display.variable} ${urdu.variable} ${arabic.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-hidden font-sans">
        {children}
        <SwRegister />
      </body>
    </html>
  );
}
