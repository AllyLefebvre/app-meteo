import type { WmoCode } from "../wmo";

/**
 * Libellés des conditions météo d'une langue. Un fichier par langue dans ce
 * dossier (`fr-CA.ts`, `en-CA.ts`, `en-US.ts`) : un code WMO manquant est une
 * erreur de compilation.
 */
export type ConditionLabels = {
  /** Libellé de chaque code WMO connu, ex. 63 → « Pluie modérée ». */
  codes: Record<WmoCode, string>;
  /** Libellé d'un code absent de la table. */
  unknown: string;
};
