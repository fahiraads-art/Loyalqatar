import type { Metadata, Viewport } from "next";
import { Manrope, Noto_Kufi_Arabic } from "next/font/google";
import React from "react";
import { AppShell } from "@/components/AppShell";
import { getPaymentFlags } from "@/lib/config";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const notoKufiArabic = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-kufi",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Loyal Qatar",
  description:
    "Order from Doha stores, delivered to your door with live tracking. Run by Loyal General Trading.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialFlags = getPaymentFlags();

  return (
    <html
      lang="en"
      dir="ltr"
      className={`${manrope.variable} ${notoKufiArabic.variable}`}
      suppressHydrationWarning
    >
      <body>
        <AppShell initialFlags={initialFlags}>{children}</AppShell>
      </body>
    </html>
  );
}
