import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import { LOCALES, localeToSegment, segmentToLocale } from "@/lib/i18n/config";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Whimcast",
  description: "Planifiez votre journée avec une météo nouvelle génération.",
};

/*
 * Mise en page racine, sous le segment de langue : /fr-ca, /en-ca, /en-us
 * (WMC-49). proxy.ts redirige les URL sans langue.
 */

/** Une version de chaque page par langue. */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ lang: localeToSegment(locale) }));
}

/** Toute autre valeur du segment (« /de-de ») renvoie une page 404. */
export const dynamicParams = false;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const locale = segmentToLocale((await params).lang);
  if (!locale) notFound();

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="relative min-h-full flex flex-col">
        <Header />
        {children}
      </body>
    </html>
  );
}
