/*
 * Langues et unités de l'application (épopée E8, WMC-44).
 *
 * Source unique pour la liste des langues, la langue par défaut, les unités
 * par défaut et les segments d'URL. Aucun code serveur : importable partout.
 */

/** Langues prises en charge, au format BCP 47. */
export const LOCALES = ["fr-CA", "en-CA", "en-US"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "fr-CA";

/** Systèmes d'unités. */
export const UNITS = ["metric", "imperial"] as const;
export type Units = (typeof UNITS)[number];

/** Unités par défaut de chaque langue : impérial aux États-Unis, métrique ailleurs. */
export const DEFAULT_UNITS: Record<Locale, Units> = {
  "fr-CA": "metric",
  "en-CA": "metric",
  "en-US": "imperial",
};

/** Segment d'URL de chaque langue (« /fr-ca/… »), toujours en minuscules. */
export const LOCALE_SEGMENTS = {
  "fr-CA": "fr-ca",
  "en-CA": "en-ca",
  "en-US": "en-us",
} as const satisfies Record<Locale, string>;
export type LocaleSegment = (typeof LOCALE_SEGMENTS)[Locale];

/** Langue courte, pour les services externes (géocodage, IA). */
export type ShortLanguage = "fr" | "en";

const SHORT_LANGUAGES: Record<Locale, ShortLanguage> = {
  "fr-CA": "fr",
  "en-CA": "en",
  "en-US": "en",
};

/**
 * Vrai si la valeur est une langue prise en charge. La casse doit être
 * exacte (« fr-CA », pas « fr-ca ») : un segment d'URL passe par
 * `segmentToLocale()`.
 */
export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function localeToSegment(locale: Locale): LocaleSegment {
  return LOCALE_SEGMENTS[locale];
}

/** Langue correspondant à un segment d'URL, ou `null` si le segment est inconnu. */
export function segmentToLocale(segment: string): Locale | null {
  return LOCALES.find((locale) => LOCALE_SEGMENTS[locale] === segment) ?? null;
}

export function getShortLanguage(locale: Locale): ShortLanguage {
  return SHORT_LANGUAGES[locale];
}
