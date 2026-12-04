import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { segmentToLocale, type Locale } from "./config";
import { mergeDictionary, type Dictionary, type DictionaryOverrides } from "./dictionary";

/*
 * Langue et dictionnaire côté serveur. `next/root-params` lit le segment
 * `[lang]` de l'URL depuis n'importe quel composant serveur, sans le passer
 * en prop (guide d'internationalisation de Next). Ce module ne peut pas être
 * importé par un composant client : ceux-ci utilisent `useDictionary()` et
 * `useLocale()`.
 */

/** Langue de la page, lue dans l'URL (« /en-us/… » → « en-US »). */
export async function getLocale(): Promise<Locale> {
  const locale = segmentToLocale((await lang()) ?? "");
  if (!locale) notFound();
  return locale;
}

/** Base anglaise, complétée par les différences de la langue. */
async function anglais(overrides: Promise<{ default: DictionaryOverrides }>): Promise<Dictionary> {
  // Annotation : une clé de fr-CA absente de en.json est une erreur de compilation.
  const base: Dictionary = (await import("@/dictionaries/en.json")).default;
  return mergeDictionary(base, (await overrides).default);
}

/** Chargés à la demande : seul le dictionnaire de la langue est lu. */
const DICTIONARIES: Record<Locale, () => Promise<Dictionary>> = {
  "fr-CA": () => import("@/dictionaries/fr-CA.json").then((module) => module.default),
  "en-CA": () => anglais(import("@/dictionaries/en-CA.json")),
  "en-US": () => anglais(import("@/dictionaries/en-US.json")),
};

/** Dictionnaire d'une langue ; par défaut, celle de la page. */
export async function getDictionary(locale?: Locale): Promise<Dictionary> {
  return DICTIONARIES[locale ?? (await getLocale())]();
}
