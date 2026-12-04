import { enCA } from "./en-CA";
import type { ConditionLabels } from "./types";

/**
 * Anglais (États-Unis) : reprend en-CA. Aucune différence pour l'instant ;
 * redéfinir ici seulement les libellés qui changent, par exemple
 * `codes: { ...enCA.codes, 3: "…" }`.
 */
export const enUS: ConditionLabels = {
  ...enCA,
};
