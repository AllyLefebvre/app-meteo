/*
 * Conversions du métrique vers l'impérial, pour l'affichage seulement : les
 * données (`WeatherData`) et le cache restent en métrique.
 *
 * Les fonctions renvoient la valeur exacte, sans arrondi : l'arrondi est fait
 * au formatage (`lib/format/mesures.ts`), avec la même règle partout.
 */

/** Mètres dans un mille terrestre (définition exacte). */
const METERS_PER_MILE = 1609.344;
/** Millimètres dans un pouce (définition exacte). */
const MM_PER_INCH = 25.4;
/** Hectopascals dans un pouce de mercure (à 0 °C). */
const HPA_PER_INHG = 33.8639;

/**
 * Lève une erreur claire si la valeur n'est pas un nombre fini. `label` nomme
 * la mesure dans le message (« température », « vent »…).
 */
export function assertFinite(value: number, label: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`Valeur invalide pour la mesure « ${label} » : ${String(value)}.`);
  }
}

/** °C → °F. 0 °C donne 32 °F, -40 °C donne -40 °F. */
export function celsiusToFahrenheit(celsius: number): number {
  assertFinite(celsius, "température");
  return (celsius * 9) / 5 + 32;
}

/** km/h → mph. 100 km/h donne environ 62,1 mph. */
export function kmhToMph(kmh: number): number {
  assertFinite(kmh, "vent");
  return (kmh * 1000) / METERS_PER_MILE;
}

/** Mètres → milles. */
export function metersToMiles(meters: number): number {
  assertFinite(meters, "distance");
  return meters / METERS_PER_MILE;
}

/** hPa → inHg. 1016 hPa donne environ 30,00 inHg. */
export function hpaToInHg(hpa: number): number {
  assertFinite(hpa, "pression");
  return hpa / HPA_PER_INHG;
}

/** mm → pouces. 2 mm donne environ 0,08 in. */
export function mmToInches(mm: number): number {
  assertFinite(mm, "précipitations");
  return mm / MM_PER_INCH;
}
