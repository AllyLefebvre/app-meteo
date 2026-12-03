import type { DateParts } from "../date-parts";

/** Espace insécable. */
export const NBSP = " ";

/**
 * Textes et formats de date d'une langue. Un fichier par langue dans ce
 * dossier (`fr-CA.ts`, `en-CA.ts`, `en-US.ts`).
 *
 * Les noms de jours et de mois sont écrits à la main plutôt que tirés d'Intl,
 * dont la casse et les abréviations varient selon le navigateur (et
 * causeraient des écarts d'hydratation entre le serveur et le client).
 */
export type LocaleData = {
  /** Du dimanche au samedi. */
  days: readonly string[];
  daysShort: readonly string[];
  /** De janvier à décembre. */
  months: readonly string[];
  monthsShort: readonly string[];
  today: string;
  todayShort: string;
  /** Libellé de l'heure en cours dans « Heure par heure ». */
  now: string;
  /** Heure seule : « 14 h 55 », « 2:55 p.m. », « 4 PM ». */
  time: (parts: DateParts) => string;
  /** Date longue sans l'heure : « Samedi 7 novembre », « Saturday, November 7 ». */
  longDate: (parts: DateParts) => string;
  /** Date courte sans l'heure : « Sam. 7 nov. », « Sat., Nov. 7 », « Sat, Nov 7 ». */
  shortDate: (parts: DateParts) => string;
  /** Séparateur entre la date et l'heure. */
  dateTimeSeparator: string;
  /** Séparateur décimal : « , » en français, « . » en anglais. */
  decimalSeparator: string;
};
