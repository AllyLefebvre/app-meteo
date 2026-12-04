import type { IconName } from "@/components/ui/Icon";
import type { WeatherCondition } from "./types";

/**
 * Codes météo WMO (table 4677, sous-ensemble utilisé par Open-Meteo) vers une
 * icône de la maquette. Les libellés ne sont pas ici : ils dépendent de la
 * langue et sont dans `lib/weather/conditions/`, un fichier par langue.
 *
 * La maquette n'a que cinq icônes de conditions : brouillard → nuage,
 * bruine, pluie verglaçante et orages → pluie, grains de neige → neige.
 */
export const WMO_ICONS = {
  0: "soleil",
  1: "nuage-soleil",
  2: "nuage-soleil",
  3: "nuage",
  45: "nuage",
  48: "nuage",
  51: "pluie",
  53: "pluie",
  55: "pluie",
  56: "pluie",
  57: "pluie",
  61: "pluie",
  63: "pluie",
  65: "pluie",
  66: "pluie",
  67: "pluie",
  71: "neige",
  73: "neige",
  75: "neige",
  77: "neige",
  80: "pluie",
  81: "pluie",
  82: "pluie",
  85: "neige",
  86: "neige",
  95: "pluie",
  96: "pluie",
  99: "pluie",
} as const satisfies Record<number, IconName>;

/** Code WMO connu (présent dans `WMO_ICONS`). */
export type WmoCode = keyof typeof WMO_ICONS;

/** Icône d'un code absent de la table. */
export const UNKNOWN_ICON: IconName = "nuage";

export function isKnownWmoCode(code: number): code is WmoCode {
  return Object.hasOwn(WMO_ICONS, code);
}

/** De nuit, le soleil des icônes devient une lune. */
const ICONES_DE_NUIT: Partial<Record<IconName, IconName>> = {
  soleil: "lune",
  "nuage-soleil": "nuage-lune",
};

/**
 * Condition d'un code WMO : le code et l'icône, sans texte. `isDay` à false
 * (heures de nuit) remplace le soleil par une lune : un ciel dégagé à 22 h
 * affiche une lune. Les jours (prévisions sur 7 jours) gardent l'icône de
 * jour. Le libellé s'obtient avec `getConditionLabel(code, locale)`.
 */
export function getWeatherCondition(code: number, isDay = true): WeatherCondition {
  const base: IconName = isKnownWmoCode(code) ? WMO_ICONS[code] : UNKNOWN_ICON;
  const icon = isDay ? base : (ICONES_DE_NUIT[base] ?? base);
  return { code, icon };
}
