import type { Locale } from "@/lib/i18n/config";
import { isKnownWmoCode } from "../wmo";
import { enCA } from "./en-CA";
import { enUS } from "./en-US";
import { frCA } from "./fr-CA";
import type { ConditionLabels } from "./types";

/*
 * Libellés des conditions météo, par langue. Les données météo n'en
 * contiennent pas (seulement le code WMO et l'icône) : la réponse de l'API
 * est la même dans toutes les langues. Aucun code serveur : importable
 * côté client.
 */

export type { ConditionLabels } from "./types";

/** Une entrée par langue : une langue manquante est une erreur de compilation. */
export const CONDITION_LABELS: Record<Locale, ConditionLabels> = {
  "fr-CA": frCA,
  "en-CA": enCA,
  "en-US": enUS,
};

/**
 * Libellé d'un code WMO dans la langue demandée : 63 → « Pluie modérée »
 * (fr-CA), « Moderate rain » (en-CA, en-US). Un code inconnu donne le
 * libellé par défaut de la langue (« Conditions inconnues »).
 */
export function getConditionLabel(code: number, locale: Locale): string {
  const labels = CONDITION_LABELS[locale];
  if (!labels) throw new RangeError(`Langue non prise en charge : « ${locale} ».`);
  return isKnownWmoCode(code) ? labels.codes[code] : labels.unknown;
}
