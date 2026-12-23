import "../globals.css";
import { fontVars } from "@/lib/fonts";
import { RegisterAdminApp } from "@/components/ServiceWorker";

// The admin panel is the only part that can be installed as an app.
export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Admin", template: "%s | Asaaz Admin" },
  applicationName: "Asaaz Admin",
  manifest: "/admin-manifest.webmanifest",
  appleWebApp: { capable: true, title: "Asaaz Admin", statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/apple-touch-icon.png" },
  robots: { index: false, follow: false },
};

export const viewport = { themeColor: "#14431f", width: "device-width", initialScale: 1 };

export default function PanelLayout({ children }) {
  return (
    <html lang="en" dir="ltr" className={`${fontVars} h-full antialiased`}>
      <body className="min-h-full flex flex-col overflow-x-hidden font-sans">
        {children}
        <RegisterAdminApp />
      </body>
    </html>
  );
}
