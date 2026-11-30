import type { WeatherData } from "./types";

/*
 * Âge d'une prévision. Sans dépendance : testable seul.
 *
 * Après sa durée de cache, Next.js sert encore une fois l'ancienne réponse
 * pendant qu'il en récupère une nouvelle en arrière-plan, quel que soit son
 * âge (WMC-59). On vérifie donc l'âge de la prévision après la lecture.
 */

/**
 * Âge maximal d'une prévision affichée, en minutes. Open-Meteo publie les
 * conditions actuelles par tranches de 15 minutes : `current.time` est le
 * début de la tranche en cours, et a donc normalement moins de 15 minutes.
 * 30 minutes laissent une tranche de marge avant de juger la prévision périmée.
 */
export const AGE_MAX_MINUTES = 30;

type Datee = Pick<WeatherData, "current" | "location">;

/**
 * Âge de la prévision en minutes : heure actuelle moins `current.time`.
 * `current.time` est en heure locale de la ville et sans fuseau
 * (« 2026-11-24T14:45 ») : on le ramène en UTC avec `utcOffsetSeconds`,
 * ce qui gère aussi les fuseaux à demi-heure (Terre-Neuve, Inde).
 */
export function ageEnMinutes(meteo: Datee, maintenant: Date = new Date()): number {
  const commeSiUtc = Date.parse(`${meteo.current.time}Z`);
  if (Number.isNaN(commeSiUtc)) return Number.POSITIVE_INFINITY;
  const instant = commeSiUtc - meteo.location.utcOffsetSeconds * 1000;
  return (maintenant.getTime() - instant) / 60_000;
}

/** Vrai si la prévision a plus de AGE_MAX_MINUTES (ou une date illisible). */
export function estPerimee(meteo: Datee, maintenant: Date = new Date()): boolean {
  return ageEnMinutes(meteo, maintenant) > AGE_MAX_MINUTES;
}

/**
 * Durée pendant laquelle un navigateur ou un CDN peut garder la prévision,
 * en secondes : le temps qu'il lui reste avant AGE_MAX_MINUTES, au plus
 * `plafond`, jamais négatif.
 */
export function fraicheurRestanteSecondes(
  meteo: Datee,
  plafond: number,
  maintenant: Date = new Date(),
): number {
  const reste = (AGE_MAX_MINUTES - ageEnMinutes(meteo, maintenant)) * 60;
  return Math.max(0, Math.min(plafond, Math.floor(reste)));
}
