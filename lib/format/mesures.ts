import { getLocaleData, NBSP, type FormatLocale } from "./locales";

/*
 * Mesures du bloc « Détails du moment » : espace insécable avant l'unité,
 * séparateur décimal de la langue (fr-CA par défaut). Unités métriques, comme
 * les données (km/h, %, mètres, hPa). Les unités impériales arriveront avec
 * WMC-47.
 */

/**
 * Nombre décimal arrondi à `maxDecimals` chiffres, sans zéro inutile :
 * « 101,9 » en fr-CA, « 101.9 » en anglais, « 4 » plutôt que « 4,0 ».
 */
export function formatDecimal(
  value: number,
  locale: FormatLocale = "fr-CA",
  maxDecimals = 1,
): string {
  const factor = 10 ** maxDecimals;
  const rounded = Math.round(value * factor) / factor;
  // Évite « -0 ».
  return String(rounded === 0 ? 0 : rounded).replace(".", getLocaleData(locale).decimalSeparator);
}

/** « 18 km/h » */
export function formatWindSpeed(kmh: number): string {
  return `${Math.round(kmh)}${NBSP}km/h`;
}

/** « 72 % » */
export function formatPercent(percent: number): string {
  return `${Math.round(percent)}${NBSP}%`;
}

/** « 1016 hPa » (sans séparateur de milliers, comme dans la maquette). */
export function formatPressure(hpa: number): string {
  return `${Math.round(hpa)}${NBSP}hPa`;
}

/**
 * Visibilité :
 * - 10 km et plus : au kilomètre (« 10 km », « 24 km ») ;
 * - de 1 à 10 km : au dixième (« 2,5 km » en fr-CA, « 2.5 km » en anglais, « 4 km ») ;
 * - moins de 1 km : par centaines de mètres (« 800 m », « 0 m »).
 */
export function formatDistance(meters: number, locale: FormatLocale = "fr-CA"): string {
  const m = Math.max(0, meters);
  if (m >= 10_000) return `${Math.round(m / 1000)}${NBSP}km`;
  if (m >= 1000) return `${formatDecimal(m / 1000, locale)}${NBSP}km`;
  return `${Math.round(m / 100) * 100}${NBSP}m`;
}
