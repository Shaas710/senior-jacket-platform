import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const cairo = localFont({
  src: "./fonts/Cairo-Variable.ttf",
  variable: "--font-cairo",
  weight: "600 900",
  display: "swap",
});

const tajawal = localFont({
  src: [
    { path: "./fonts/Tajawal-Light.ttf", weight: "300", style: "normal" },
    { path: "./fonts/Tajawal-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/Tajawal-Medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/Tajawal-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-tajawal",
  display: "swap",
});

const mono = localFont({
  src: [
    { path: "./fonts/IBMPlexMono-Medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/IBMPlexMono-SemiBold.ttf", weight: "600", style: "normal" },
  ],
  variable: "--font-mono-data",
  display: "swap",
});

export const metadata: Metadata = {
  title: "جاكيت التوجيهي | منصة الطلبات الرسمية",
  description: "اطلب جاكيت التوجيهي الخاص بك وصمّمه بنفسك — منصة رسمية لطلاب المدرسة",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.variable} ${tajawal.variable} ${mono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
