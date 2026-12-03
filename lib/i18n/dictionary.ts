import type frCA from "@/dictionaries/fr-CA.json";

/*
 * Dictionnaires de l'interface (WMC-50) : un fichier JSON par langue dans
 * `dictionaries/`. Ce module ne contient que les types et des fonctions
 * pures : importable côté serveur comme côté client. Le chargement est dans
 * `lib/i18n/server.ts`.
 */

/**
 * Forme d'un dictionnaire, tirée de fr-CA (la langue de référence) : une clé
 * absente de la base anglaise fait échouer la compilation.
 */
export type Dictionary = typeof frCA;

/** Différences d'une langue par rapport à sa base (en-CA, en-US). */
export type DictionaryOverrides = DeepPartial<Dictionary>;

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Base anglaise + différences d'une langue (en-CA, en-US), clé par clé. */
export function mergeDictionary(base: Dictionary, overrides: DictionaryOverrides): Dictionary {
  const merge = (a: Record<string, unknown>, b: Record<string, unknown>): Record<string, unknown> => {
    const result: Record<string, unknown> = { ...a };
    for (const [key, value] of Object.entries(b)) {
      result[key] = isObject(value) && isObject(a[key]) ? merge(a[key], value) : value;
    }
    return result;
  };
  return merge(base, overrides) as Dictionary;
}

/**
 * Remplace les variables d'un texte : `interpoler("Retirer {nom}", { nom:
 * "Montréal" })` → « Retirer Montréal ». Une variable absente reste telle
 * quelle, pour être repérée.
 */
export function interpoler(texte: string, variables: Record<string, string | number>): string {
  return texte.replace(/\{(\w+)\}/g, (match, nom: string) =>
    nom in variables ? String(variables[nom]) : match,
  );
}
