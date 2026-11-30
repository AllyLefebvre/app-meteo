"use client";

import { useSyncExternalStore } from "react";
import { abonnerFavoris, lireFavoris, lireFavorisServeur } from "@/lib/favoris";

/**
 * Villes favorites, tenues à jour quand elles changent dans cet onglet ou
 * dans un autre. Liste vide au rendu serveur et pendant l'hydratation : les
 * favoris ne sont lus qu'une fois le composant monté (pas d'écart
 * d'hydratation).
 */
export function useFavoris() {
  return useSyncExternalStore(abonnerFavoris, lireFavoris, lireFavorisServeur);
}
