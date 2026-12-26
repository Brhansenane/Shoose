import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { settings } from "@/config/settings";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { NotificationToasts } from "@/components/NotificationToasts";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${settings.storeName} | أحذية بالجملة بالكراتين`,
    template: `%s | ${settings.storeName}`,
  },
  description:
    "متجر جملة مستقل لبيع الأحذية بالكراتين والدرازن. الحد الأدنى للطلب درزن واحد (12 زوجاً)، مع خصومات على الكميات.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <NotificationToasts />
      </body>
    </html>
  );
}
