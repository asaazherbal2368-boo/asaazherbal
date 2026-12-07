import { Poppins, Playfair_Display, Noto_Nastaliq_Urdu, Noto_Naskh_Arabic } from "next/font/google";
import "./globals.css";
import { getI18n } from "@/lib/locale";
import SwRegister from "@/components/SwRegister";

const body = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--nf-body" });
const display = Playfair_Display({ subsets: ["latin"], weight: ["700", "800", "900"], style: ["normal", "italic"], variable: "--nf-display" });
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: ["400", "700"], variable: "--nf-urdu" });
const arabic = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: ["400", "700"], variable: "--nf-arabic" });

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Asaaz Herbal — Fast Smarting Capsules Plus Qahwa", template: "%s | Asaaz Herbal" },
  description:
    "100% natural herbal weight loss formula by Hakeem Saleem. Fast Smarting Capsules and Slimming Qahwa — reduce body fat, boost metabolism, improve digestion.",
  applicationName: "Asaaz Herbal",
  appleWebApp: { capable: true, title: "Asaaz Herbal", statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/apple-touch-icon.png" },
  openGraph: { type: "website", siteName: "Asaaz Herbal", images: ["/icons/og.png"] },
};

export const viewport = {
  themeColor: "#14431f",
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
