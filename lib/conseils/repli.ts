import { formatPercent, formatTemperature } from "@/lib/format";
import type { WeatherData } from "@/lib/weather";
import { heureLocale, libelleCondition, nomDuJour } from "./donnees";
import type { ContenuConseils } from "./types";

/*
 * Réponse de repli, sans IA : servie quand l'appel à Claude échoue, est
 * refusé ou renvoie un contenu invalide. Des règles simples, tirées des mêmes
 * données : elles ne peuvent pas contredire la météo affichée.
 */

/** Probabilité de pluie à partir de laquelle on conseille le parapluie. */
export const SEUIL_PARAPLUIE = 40;

function tenue(ressenti: number, pluie: boolean): string {
  const base =
    ressenti <= -10
      ? "Manteau d'hiver, tuque et mitaines"
      : ressenti <= 0
        ? "Manteau chaud et tuque"
        : ressenti <= 10
          ? "Manteau mi-saison"
          : ressenti <= 18
            ? "Veste légère"
            : "Vêtements légers";
  return pluie ? `${base}, et un imperméable` : base;
}

/** « 18 h », ou « demain 8 h » si l'heure tombe le lendemain (même date ISO locale). */
function quand(meteo: WeatherData, iso: string): string {
  const heure = heureLocale(meteo, iso);
  if (iso.slice(0, 10) === meteo.current.time.slice(0, 10)) return heure;
  // L'heure utilise une espace insécable (« 0 h ») : \s la reconnaît.
  return /^0\s*h$/.test(heure) ? "minuit" : `demain ${heure}`;
}

function parapluie(meteo: WeatherData): string {
  const heure = meteo.hourly.find((h) => h.precipitationProbability >= SEUIL_PARAPLUIE);
  if (!heure) return "Pas nécessaire dans les prochaines heures";
  return heure === meteo.hourly[0]
    ? `Oui, dès maintenant (${formatPercent(heure.precipitationProbability)})`
    : `Oui, dès ${quand(meteo, heure.time)} (${formatPercent(heure.precipitationProbability)})`;
}

/** Heure de jour la plus agréable : peu de pluie, puis la plus douce. */
function sortie(meteo: WeatherData): string {
  const deJour = meteo.hourly.filter((h) => h.isDay);
  if (deJour.length === 0) return "Demain, en journée";
  const meilleure = deJour.reduce((a, b) =>
    b.precipitationProbability < a.precipitationProbability ||
    (b.precipitationProbability === a.precipitationProbability && b.temperature > a.temperature)
      ? b
      : a,
  );
  const moment = quand(meteo, meilleure.time);
  return moment.startsWith("demain") ? `Demain vers ${moment.slice(7)}` : `Vers ${moment}`;
}

function semaine(meteo: WeatherData): string {
  const jours = meteo.daily.map((jour, index) => ({ jour, index })).slice(1);
  if (jours.length === 0) return "Prévisions de la semaine indisponibles";

  const neige = jours.find(({ jour }) => jour.condition.icon === "neige");
  if (neige) return `Neige possible ${nomDuJour(meteo, neige.index).toLowerCase()}`;

  const pluie = jours.find(({ jour }) => jour.precipitationProbability >= 60);
  if (pluie) return `Pluie probable ${nomDuJour(meteo, pluie.index).toLowerCase()}`;

  const douce = jours.reduce((a, b) => (b.jour.max > a.jour.max ? b : a));
  return `Journée la plus douce : ${nomDuJour(meteo, douce.index).toLowerCase()} (${formatTemperature(douce.jour.max)})`;
}

export function conseilsDeRepli(meteo: WeatherData): ContenuConseils {
  const { current } = meteo;
  const pluieAVenir = meteo.hourly.some((h) => h.precipitationProbability >= SEUIL_PARAPLUIE);
  const resume = [
    `${libelleCondition(current.condition)}, ${formatTemperature(current.temperature)} (ressenti ${formatTemperature(current.feelsLike)}).`,
    `Aujourd'hui entre ${formatTemperature(current.min)} et ${formatTemperature(current.max)}.`,
    pluieAVenir ? "De la pluie est possible dans les prochaines heures." : "",
  ]
    .filter(Boolean)
    .join(" ");

  return {
    resume,
    conseils: {
      tenue: tenue(current.feelsLike, pluieAVenir),
      sortie: sortie(meteo),
      parapluie: parapluie(meteo),
      semaine: semaine(meteo),
    },
  };
}
