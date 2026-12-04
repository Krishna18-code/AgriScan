import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import "./globals.css";
import { getAvailableLocales } from "@/i18n/locales";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BottomNav } from "@/components/layout/BottomNav";

export const metadata: Metadata = {
  title: {
    default: "AgriScan AI — Simple Plant Health & Care Helper",
    template: "%s | AgriScan AI",
  },
  description:
    "Upload or snap a plant photo to identify the plant, check for diseases or pests, and read simple steps to help it grow well.",
};

export const viewport: Viewport = {
  themeColor: "#15803d",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();
  const availableLocales = getAvailableLocales();
  const t = await getTranslations("Common");

  return (
    <html lang={locale}>
      <body className="flex min-h-screen flex-col bg-[#f3f7f2] text-[#0f2414]">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#14532d] focus:px-4 focus:py-3 focus:font-bold focus:text-white"
          >
            {t("skipToMain")}
          </a>

          <Header availableLocales={availableLocales} />

          <main
            id="main-content"
            className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8"
          >
            {children}
          </main>

          <Footer />
          <BottomNav />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
