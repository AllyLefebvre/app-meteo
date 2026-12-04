import {
  formatPercent,
  formatTemperature,
  formatTime,
  formatWindSpeed,
  getDateParts,
  getLocaleData,
} from "@/lib/format";
import type { WeatherCondition, WeatherData } from "@/lib/weather";
import { getConditionLabel } from "@/lib/weather/conditions";

/*
 * Description de la météo envoyée au modèle : courte, lisible, déjà dans
 * l'heure locale de la ville et dans les formats du site (« 14 h », « -2° »,
 * « 18 km/h »), pour que le texte généré les reprenne tels quels.
 */

const LOCALE = "fr-CA";

/** Nom du jour : « Aujourd'hui » pour le premier, puis « Dimanche »… */
export function nomDuJour(meteo: WeatherData, index: number): string {
  const langue = getLocaleData(LOCALE);
  if (index === 0) return langue.today;
  const { weekday } = getDateParts(meteo.daily[index].date, meteo.location.timezone);
  return langue.days[weekday];
}

/** Libellé d'une condition : « Pluie modérée ». */
export function libelleCondition(condition: WeatherCondition): string {
  return getConditionLabel(condition.code, LOCALE);
}

/** Heure locale : « 14 h », « 14 h 45 ». */
export function heureLocale(meteo: WeatherData, iso: string): string {
  return formatTime(iso, { locale: LOCALE, timeZone: meteo.location.timezone });
}

/** Valeur facultative : « inconnue » plutôt qu'une valeur inventée. */
function ouInconnu(valeur: number | null, format: (n: number) => string): string {
  return valeur === null ? "inconnue" : format(valeur);
}

export function decrireMeteo(meteo: WeatherData, nom: string): string {
  const { current, hourly, daily } = meteo;
  const maintenant = `${nomDuJour(meteo, 0)}, ${heureLocale(meteo, current.time)}`;

  const lignes = [
    `Ville : ${nom}`,
    `Maintenant (${maintenant}, ${current.isDay ? "jour" : "nuit"}) : ${formatTemperature(current.temperature)}, ressenti ${formatTemperature(current.feelsLike)}, ${libelleCondition(current.condition)}.`,
    `Vent ${formatWindSpeed(current.windSpeed)}, rafales ${ouInconnu(current.windGusts, formatWindSpeed)}, humidité ${ouInconnu(current.humidity, formatPercent)}.`,
    `Aujourd'hui : min ${formatTemperature(current.min)}, max ${formatTemperature(current.max)}, lever ${heureLocale(meteo, current.sunrise)}, coucher ${heureLocale(meteo, current.sunset)}.`,
    "",
    "Prochaines heures (heure : température, condition, probabilité de pluie) :",
    ...hourly.map(
      (h) =>
        `- ${heureLocale(meteo, h.time)} : ${formatTemperature(h.temperature)}, ${libelleCondition(h.condition)}, pluie ${formatPercent(h.precipitationProbability)}${h.isDay ? "" : " (nuit)"}`,
    ),
    "",
    "7 prochains jours (jour : min / max, condition, probabilité de pluie, rafales max) :",
    ...daily.map(
      (j, i) =>
        `- ${nomDuJour(meteo, i)} : ${formatTemperature(j.min)} / ${formatTemperature(j.max)}, ${libelleCondition(j.condition)}, pluie ${formatPercent(j.precipitationProbability)}, rafales ${formatWindSpeed(j.windGustsMax)}`,
    ),
  ];

  return lignes.join("\n");
}
