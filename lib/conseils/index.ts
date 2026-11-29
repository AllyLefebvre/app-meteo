import "server-only";

import type { Coordinates, WeatherData } from "@/lib/weather";
import { genererConseils } from "./claude";
import { decrireMeteo } from "./donnees";
import { conseilsDeRepli } from "./repli";
import type { ConseilsReponse, Langue, Unites } from "./types";

/*
 * Résumé IA et Conseils d'une ville, avec cache.
 *
 * Chaque appel à Claude est facturé : la réponse est gardée en mémoire par
 * ville (coordonnées arrondies à 0,01°, environ 1 km), par heure locale de la
 * ville, par langue et par unités. Une réponse de repli n'est gardée que
 * 5 minutes, pour retenter l'IA rapidement.
 *
 * Limite : ce cache vit dans la mémoire du serveur. Il repart à zéro à chaque
 * redémarrage, et chaque instance a le sien si l'application tourne sur
 * plusieurs serveurs (à revoir au déploiement, WMC-39).
 */

const DUREE_IA_MS = 60 * 60 * 1000;
const DUREE_REPLI_MS = 5 * 60 * 1000;
/** Au-delà, les entrées les plus anciennes sont retirées. */
const TAILLE_MAX = 500;

type Entree = { expire: number; reponse: Promise<ConseilsReponse> };

const cache = new Map<string, Entree>();

export type OptionsConseils = {
  meteo: WeatherData;
  coordonnees: Coordinates;
  /** Nom affiché (« Montréal, QC »), donné au modèle comme contexte. */
  nom: string;
  langue: Langue;
  unites: Unites;
};

/** Clé de cache : ville, heure locale de la ville, langue et unités. */
export function cleDeCache({ meteo, coordonnees, langue, unites }: OptionsConseils): string {
  const ville = `${coordonnees.latitude.toFixed(2)},${coordonnees.longitude.toFixed(2)}`;
  // « 2026-11-24T14:45 » → « 2026-11-24T14 »
  const heure = meteo.current.time.slice(0, 13);
  return `${ville}|${heure}|${langue}|${unites}`;
}

async function produire(options: OptionsConseils): Promise<ConseilsReponse> {
  const { meteo, nom, langue, unites } = options;
  const entete = { langue, unites, heureMeteo: meteo.current.time };

  try {
    const ia = await genererConseils(decrireMeteo(meteo, nom));
    if (ia) return { ...ia, source: "ia", ...entete };
  } catch (erreur) {
    console.error("[conseils] préparation des données impossible", erreur);
  }
  return { ...conseilsDeRepli(meteo), source: "repli", ...entete };
}

export function getConseils(options: OptionsConseils): Promise<ConseilsReponse> {
  const cle = cleDeCache(options);
  const maintenant = Date.now();
  const existante = cache.get(cle);
  if (existante && existante.expire > maintenant) return existante.reponse;

  // La promesse est gardée tout de suite : deux requêtes simultanées pour la
  // même ville partagent un seul appel à l'IA.
  const reponse = produire(options);
  cache.set(cle, { expire: maintenant + DUREE_IA_MS, reponse });
  reponse.then(
    (r) => {
      if (r.source === "repli") {
        const entree = cache.get(cle);
        if (entree?.reponse === reponse) entree.expire = Date.now() + DUREE_REPLI_MS;
      }
    },
    // Même le repli a échoué : on ne garde pas l'échec en cache.
    () => {
      if (cache.get(cle)?.reponse === reponse) cache.delete(cle);
    },
  );

  while (cache.size > TAILLE_MAX) {
    const plusAncienne = cache.keys().next().value;
    if (plusAncienne === undefined) break;
    cache.delete(plusAncienne);
  }
  return reponse;
}

export { LANGUES, UNITES } from "./types";
export type { ConseilsReponse, Langue, Unites } from "./types";
