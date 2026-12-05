import { DEFAULT_UNITS, UNITS, type Locale, type Units } from "@/lib/i18n/config";

/*
 * Unités choisies par l'utilisateur (WMC-51). Fonctions pures : utilisables
 * côté serveur (lib/units/server.ts) et côté client (sélecteur d'unités).
 */

/**
 * Cookie des unités choisies (valeur : « metric » ou « imperial »). Posé par
 * le sélecteur d'unités ; lu côté serveur pour que la page arrive
 * directement dans les bonnes unités, sans saut à l'affichage.
 */
export const UNITS_COOKIE = "whimcast-unites";

export function isUnits(value: unknown): value is Units {
  return typeof value === "string" && (UNITS as readonly string[]).includes(value);
}

/** Unités choisies (cookie) ; sinon, celles de la langue de la page. */
export function resolveUnits(cookie: string | undefined, locale: Locale): Units {
  return isUnits(cookie) ? cookie : DEFAULT_UNITS[locale];
}
