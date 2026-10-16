import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "رِواق — تفاصيل تصنع سكينة المكان",
  description: "اختيارات منزلية هادئة من رِواق. متجر تجريبي بمنتجات وبيانات اصطناعية.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
