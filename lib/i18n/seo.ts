import type { Metadata } from "next";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "./config";
import { localizePath } from "./routing";

/*
 * Référencement multilingue (WMC-52) : chaque page déclare sa version dans
 * chaque langue (hreflang), une version par défaut (x-default, fr-CA) et sa
 * propre URL canonique. Fonctions pures : utilisables dans generateMetadata
 * et dans app/sitemap.ts.
 */

/**
 * Adresse publique du site, sans barre finale. Les balises hreflang et le
 * sitemap exigent des URL absolues : définir `SITE_URL` au déploiement
 * (WMC-39), ex. « https://whimcast.app ». Par défaut, le serveur local.
 */
export function siteUrl(): URL {
  return new URL(process.env.SITE_URL || "http://localhost:3000");
}

/** Chemin d'une page dans chaque langue, plus x-default (la version fr-CA). */
export function versionsLinguistiques(chemin: string): Record<Locale | "x-default", string> {
  const versions = Object.fromEntries(
    LOCALES.map((locale) => [locale, localizePath(locale, chemin)]),
  ) as Record<Locale, string>;
  return { ...versions, "x-default": versions[DEFAULT_LOCALE] };
}

/**
 * `alternates` des métadonnées d'une page : canonique dans la langue de la
 * page, et ses versions dans les autres langues. `chemin` est le chemin
 * interne sans langue (« / », « /previsions?lat=… »). Les chemins sont
 * relatifs : `metadataBase` (mise en page racine) les rend absolus.
 */
export function alternatesPour(locale: Locale, chemin: string): Metadata["alternates"] {
  return {
    canonical: localizePath(locale, chemin),
    languages: versionsLinguistiques(chemin),
  };
}
