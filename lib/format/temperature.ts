import type { Units } from "@/lib/i18n/config";
import { assertFinite, celsiusToFahrenheit } from "@/lib/units";

/**
 * Arrondit une température au degré près, la moitié s'éloignant de zéro
 * (2,5 → 3 et -2,5 → -3, alors que `Math.round(-2.5)` donne -2). Ne renvoie
 * jamais -0.
 */
export function roundTemperature(degrees: number): number {
  if (!Number.isFinite(degrees)) {
    throw new RangeError(`Température invalide : ${degrees}.`);
  }
  const rounded = Math.sign(degrees) * Math.round(Math.abs(degrees));
  return rounded === 0 ? 0 : rounded;
}

/**
 * Température reçue en °C, affichée en °C (métrique) ou en °F (impérial),
 * au degré près : « 12° », « -3° », « 0° » (jamais « -0° »).
 * L'unité n'est pas écrite, comme dans la maquette.
 */
export function formatTemperature(celsius: number, units: Units = "metric"): string {
  assertFinite(celsius, "température");
  const degrees = units === "imperial" ? celsiusToFahrenheit(celsius) : celsius;
  return `${roundTemperature(degrees)}°`;
}
