import type { PrevisionsLieu } from "@/lib/previsions";

/*
 * Villes favorites, enregistrées dans le navigateur (localStorage), sans
 * compte : elles sont propres à chaque navigateur et appareil.
 *
 * Format stocké (clé FAVORIS_CLE) :
 *   { "version": 1, "villes": [{ "nom": "Montréal, QC", "latitude": 45.5088, "longitude": -73.5878 }] }
 *
 * Mêmes champs que l'URL /previsions (voir lib/previsions.ts). Coordonnées
 * arrondies à 4 décimales, comme dans l'URL : une ville ouverte depuis la
 * recherche, les villes populaires ou un lien partagé est reconnue comme le
 * même favori.
 *
 * Lecture tolérante : données absentes, corrompues, d'une autre version ou
 * localStorage indisponible (navigation privée, stockage bloqué) → liste vide,
 * sans erreur.
 */

export const FAVORIS_CLE = "whimcast-favoris";

/** À augmenter si le format change (avec une migration de l'ancien format). */
export const FAVORIS_VERSION = 1;

/** Nombre maximal de villes favorites. */
export const MAX_FAVORIS = 6;

/** Au-delà, le nom n'est pas un libellé de ville (même limite que l'URL). */
const MAX_NOM = 100;

export type Favori = PrevisionsLieu;

/** Liste vide partagée : même référence à chaque lecture (useSyncExternalStore). */
const AUCUN_FAVORI: readonly Favori[] = Object.freeze([]);

/** Arrondi à 4 décimales, comme lienPrevisions. */
function arrondir(n: number): number {
  return Number(n.toFixed(4));
}

/** Même ville : mêmes coordonnées arrondies (le nom peut différer). */
export function memeVille(a: Pick<Favori, "latitude" | "longitude">, b: Pick<Favori, "latitude" | "longitude">): boolean {
  return arrondir(a.latitude) === arrondir(b.latitude) && arrondir(a.longitude) === arrondir(b.longitude);
}

export function estFavori(favoris: readonly Favori[], lieu: Pick<Favori, "latitude" | "longitude">): boolean {
  return favoris.some((favori) => memeVille(favori, lieu));
}

/** Favori valide et normalisé ; null si l'entrée est invalide. */
function normaliser(entree: unknown): Favori | null {
  if (typeof entree !== "object" || entree === null) return null;
  const { nom, latitude, longitude } = entree as Record<string, unknown>;
  if (typeof nom !== "string" || typeof latitude !== "number" || typeof longitude !== "number") {
    return null;
  }
  const nomPropre = nom.trim().slice(0, MAX_NOM);
  if (!nomPropre) return null;
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) return null;
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) return null;
  return { nom: nomPropre, latitude: arrondir(latitude), longitude: arrondir(longitude) };
}

/**
 * Lit la liste dans le texte stocké. Les entrées invalides et les doublons
 * sont ignorés ; un format inconnu donne une liste vide.
 */
export function lireFavorisTexte(texte: string | null): readonly Favori[] {
  if (!texte) return AUCUN_FAVORI;
  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return AUCUN_FAVORI;
  }
  if (typeof donnees !== "object" || donnees === null) return AUCUN_FAVORI;
  const { version, villes } = donnees as Record<string, unknown>;
  if (version !== FAVORIS_VERSION || !Array.isArray(villes)) return AUCUN_FAVORI;

  const favoris: Favori[] = [];
  for (const entree of villes) {
    const favori = normaliser(entree);
    if (favori && !estFavori(favoris, favori) && favoris.length < MAX_FAVORIS) {
      favoris.push(favori);
    }
  }
  return favoris.length ? favoris : AUCUN_FAVORI;
}

/** localStorage, ou null s'il est indisponible (son simple accès peut lever une erreur). */
function stockage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function lireTexte(): string | null {
  try {
    return stockage()?.getItem(FAVORIS_CLE) ?? null;
  } catch {
    return null;
  }
}

/*
 * Dernière lecture gardée en mémoire : la liste ne change de référence que
 * quand le texte stocké change (exigence de useSyncExternalStore).
 */
let cacheTexte: string | null = null;
let cacheFavoris: readonly Favori[] = AUCUN_FAVORI;

/** Favoris enregistrés, dans l'ordre d'ajout. */
export function lireFavoris(): readonly Favori[] {
  const texte = lireTexte();
  if (texte !== cacheTexte) {
    cacheTexte = texte;
    cacheFavoris = lireFavorisTexte(texte);
  }
  return cacheFavoris;
}

/** Liste lue côté serveur et pendant l'hydratation : aucun favori. */
export function lireFavorisServeur(): readonly Favori[] {
  return AUCUN_FAVORI;
}

/** Prévient les composants du même onglet (l'événement storage ne vise que les autres onglets). */
const EVENEMENT_LOCAL = "whimcast-favoris-change";

/** Enregistre la liste ; false si le stockage est indisponible ou plein. */
function ecrire(favoris: readonly Favori[]): boolean {
  try {
    const s = stockage();
    if (!s) return false;
    s.setItem(FAVORIS_CLE, JSON.stringify({ version: FAVORIS_VERSION, villes: favoris }));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(EVENEMENT_LOCAL));
  return true;
}

export type ResultatAjout = "ajoute" | "deja-favori" | "limite-atteinte" | "stockage-indisponible";

export function ajouterFavori(lieu: Favori): ResultatAjout {
  const favori = normaliser(lieu);
  if (!favori) return "stockage-indisponible";
  const favoris = lireFavoris();
  if (estFavori(favoris, favori)) return "deja-favori";
  if (favoris.length >= MAX_FAVORIS) return "limite-atteinte";
  return ecrire([...favoris, favori]) ? "ajoute" : "stockage-indisponible";
}

/** Retire la ville ; false si elle n'était pas en favori ou si l'écriture échoue. */
export function retirerFavori(lieu: Pick<Favori, "latitude" | "longitude">): boolean {
  const favoris = lireFavoris();
  if (!estFavori(favoris, lieu)) return false;
  return ecrire(favoris.filter((favori) => !memeVille(favori, lieu)));
}

/**
 * Abonnement aux changements (même onglet et autres onglets), pour
 * useSyncExternalStore. Renvoie la fonction de désabonnement.
 */
export function abonnerFavoris(rappel: () => void): () => void {
  const surStockage = (event: StorageEvent) => {
    // key null : tout le stockage a été vidé.
    if (event.key === FAVORIS_CLE || event.key === null) rappel();
  };
  window.addEventListener("storage", surStockage);
  window.addEventListener(EVENEMENT_LOCAL, rappel);
  return () => {
    window.removeEventListener("storage", surStockage);
    window.removeEventListener(EVENEMENT_LOCAL, rappel);
  };
}
