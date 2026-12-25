import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { DictionaryProvider } from "@/components/i18n/DictionaryProvider";
import Header from "@/components/layout/Header";
import { LOCALES, localeToSegment, segmentToLocale } from "@/lib/i18n/config";
import { siteUrl } from "@/lib/i18n/seo";
import { getDictionary } from "@/lib/i18n/server";
import { COULEURS_BARRE, scriptTheme } from "@/lib/theme";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getDictionary();
  return {
    // Rend absolues les URL relatives des métadonnées (canonique, hreflang).
    metadataBase: siteUrl(),
    title: meta.titre,
    description: meta.description,
  };
}

/*
 * Couleur de la barre du navigateur mobile (WMC-58), selon le thème de
 * l'appareil. Un thème forcé par l'interrupteur la remplace (lib/theme.ts).
 */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: COULEURS_BARRE.clair },
    { media: "(prefers-color-scheme: dark)", color: COULEURS_BARRE.sombre },
  ],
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
  const dictionary = await getDictionary(locale);

  return (
    // suppressHydrationWarning : le script du thème pose data-theme sur <html>
    // avant que React ne prenne la main.
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Thème enregistré appliqué avant le premier affichage, sans flash (WMC-57). */}
        <script dangerouslySetInnerHTML={{ __html: scriptTheme() }} />
      </head>
      <body className="relative min-h-full flex flex-col">
        {/* Textes de l'interface pour les composants client (useDictionary). */}
        <DictionaryProvider dictionary={dictionary}>
          <Header />
          {children}
        </DictionaryProvider>
      </body>
    </html>
  );
}
