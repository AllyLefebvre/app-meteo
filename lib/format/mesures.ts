import type { Units } from "@/lib/i18n/config";
import { assertFinite, hpaToInHg, kmhToMph, metersToMiles, mmToInches } from "@/lib/units";
import { getLocaleData, NBSP, type FormatLocale } from "./locales";

/*
 * Mesures météo, reçues en métrique (km/h, %, mètres, hPa, mm) et affichées
 * en métrique ou en impérial selon `units`. Espace insécable avant l'unité,
 * séparateur décimal de la langue. Par défaut : métrique, fr-CA.
 *
 * Règles d'arrondi (les mêmes dans tous les blocs, jamais de « -0 ») :
 * voir le tableau « Unités et arrondis » du README.
 */

export type MeasureOptions = {
  units?: Units;
  locale?: FormatLocale;
};

/** Arrondi à `decimals` chiffres, sans « -0 ». */
function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  const rounded = Math.round(value * factor) / factor;
  return rounded === 0 ? 0 : rounded;
}

function withSeparator(text: string, locale: FormatLocale): string {
  return text.replace(".", getLocaleData(locale).decimalSeparator);
}

/**
 * Nombre décimal arrondi à `maxDecimals` chiffres, sans zéro inutile :
 * « 101,9 » en fr-CA, « 101.9 » en anglais, « 4 » plutôt que « 4,0 ».
 */
export function formatDecimal(
  value: number,
  locale: FormatLocale = "fr-CA",
  maxDecimals = 1,
): string {
  assertFinite(value, "nombre");
  return withSeparator(String(roundTo(value, maxDecimals)), locale);
}

/** Nombre avec exactement `decimals` chiffres après la virgule : « 30,00 », « 0.08 ». */
export function formatFixed(value: number, decimals: number, locale: FormatLocale = "fr-CA"): string {
  assertFinite(value, "nombre");
  return withSeparator(roundTo(value, decimals).toFixed(decimals), locale);
}

/** Vent, au km/h ou au mph entier : « 18 km/h », « 11 mph ». */
export function formatWindSpeed(kmh: number, { units = "metric" }: MeasureOptions = {}): string {
  assertFinite(kmh, "vent");
  return units === "imperial"
    ? `${Math.round(kmhToMph(kmh))}${NBSP}mph`
    : `${Math.round(kmh)}${NBSP}km/h`;
}

/** « 72 % ». Identique dans les deux systèmes d'unités. */
export function formatPercent(percent: number): string {
  assertFinite(percent, "pourcentage");
  return `${Math.round(percent)}${NBSP}%`;
}

/**
 * Pression :
 * - métrique : au hPa entier, sans séparateur de milliers (« 1016 hPa »,
 *   comme dans la maquette) ;
 * - impérial : au centième d'inHg (« 30.00 inHg », « 30,09 inHg » en fr-CA).
 */
export function formatPressure(
  hpa: number,
  { units = "metric", locale = "fr-CA" }: MeasureOptions = {},
): string {
  assertFinite(hpa, "pression");
  return units === "imperial"
    ? `${formatFixed(hpaToInHg(hpa), 2, locale)}${NBSP}inHg`
    : `${Math.round(hpa)}${NBSP}hPa`;
}

/**
 * Distance (visibilité), en kilomètres ou en milles :
 * - 10 et plus : à l'unité (« 24 km », « 12 mi ») ;
 * - de 1 à 10 : au dixième (« 2,5 km », « 4 km », « 1.6 mi ») ;
 * - moins de 1 : par centaines de mètres en métrique (« 800 m », « 0 m »),
 *   au dixième de mille en impérial (« 0.5 mi », « 0 mi »).
 */
export function formatDistance(
  meters: number,
  { units = "metric", locale = "fr-CA" }: MeasureOptions = {},
): string {
  assertFinite(meters, "distance");
  const m = Math.max(0, meters);
  if (units === "imperial") {
    const miles = metersToMiles(m);
    if (miles >= 10) return `${Math.round(miles)}${NBSP}mi`;
    return `${formatDecimal(miles, locale)}${NBSP}mi`;
  }
  if (m >= 10_000) return `${Math.round(m / 1000)}${NBSP}km`;
  if (m >= 1000) return `${formatDecimal(m / 1000, locale)}${NBSP}km`;
  return `${Math.round(m / 100) * 100}${NBSP}m`;
}

/**
 * Précipitations :
 * - métrique : au dixième de mm, sans zéro inutile (« 2 mm », « 0,4 mm ») ;
 * - impérial : au centième de pouce (« 0.08 in », « 0.00 in »).
 */
export function formatPrecipitation(
  mm: number,
  { units = "metric", locale = "fr-CA" }: MeasureOptions = {},
): string {
  assertFinite(mm, "précipitations");
  const value = Math.max(0, mm);
  return units === "imperial"
    ? `${formatFixed(mmToInches(value), 2, locale)}${NBSP}in`
    : `${formatDecimal(value, locale)}${NBSP}mm`;
}
