import { z } from "zod";

/*
 * Contrat de GET /api/insights (Résumé IA et Conseils Whimcast), partagé
 * entre le serveur et l'interface. Ce fichier ne contient aucun code
 * serveur : un composant client peut l'importer.
 *
 * GET /api/insights?lat=45.5088&lon=-73.5878&nom=Montréal%2C+QC
 * Succès : 200 avec un `ConseilsReponse`, généré par l'IA ou, en cas d'échec,
 * calculé à partir des données (`source: "repli"`). La page ne dépend donc
 * jamais du succès de l'appel à l'IA.
 */

/** Langues prises en charge. en-CA et en-US arriveront avec WMC-45. */
export const LANGUES = ["fr-CA"] as const;
export type Langue = (typeof LANGUES)[number];

/** Systèmes d'unités pris en charge. L'impérial arrivera avec WMC-45. */
export const UNITES = ["metrique"] as const;
export type Unites = (typeof UNITES)[number];

/**
 * Réponse attendue du modèle (sortie structurée) : un résumé et les quatre
 * conseils de la maquette. Les longueurs sont vérifiées à la réception.
 */
export const ContenuConseilsSchema = z.object({
  /** Une ou deux phrases sur la journée (bloc « Résumé IA »). */
  resume: z.string(),
  conseils: z.object({
    /** Quoi porter : « Manteau mi-saison et tuque ». */
    tenue: z.string(),
    /** Meilleur moment pour sortir : « Entre 12 h et 15 h ». */
    sortie: z.string(),
    /** Parapluie : « Oui, dès 18 h ». */
    parapluie: z.string(),
    /** Cette semaine : « Neige possible vendredi : pensez aux pneus d'hiver ». */
    semaine: z.string(),
  }),
});

export type ContenuConseils = z.infer<typeof ContenuConseilsSchema>;

/** Limites de longueur, pour que le texte tienne dans les blocs de la maquette. */
export const LONGUEUR_MAX = { resume: 240, conseil: 90 } as const;

/** Version stricte, appliquée à ce que renvoie le modèle. */
export const ContenuConseilsStrictSchema = z.object({
  resume: z.string().trim().min(1).max(LONGUEUR_MAX.resume),
  conseils: z.object({
    tenue: z.string().trim().min(1).max(LONGUEUR_MAX.conseil),
    sortie: z.string().trim().min(1).max(LONGUEUR_MAX.conseil),
    parapluie: z.string().trim().min(1).max(LONGUEUR_MAX.conseil),
    semaine: z.string().trim().min(1).max(LONGUEUR_MAX.conseil),
  }),
});

export type ConseilsReponse = ContenuConseils & {
  /** « ia » : généré par Claude ; « repli » : calculé sans IA, après un échec. */
  source: "ia" | "repli";
  langue: Langue;
  unites: Unites;
  /** Heure de la météo utilisée, heure locale de la ville (« 2026-11-24T14:45 »). */
  heureMeteo: string;
};
