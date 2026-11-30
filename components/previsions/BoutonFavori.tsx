"use client";

import { BASE, VARIANTS } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { useFavoris } from "@/components/ui/useFavoris";
import {
  ajouterFavori,
  estFavori,
  MAX_FAVORIS,
  retirerFavori,
} from "@/lib/favoris";
import type { PrevisionsLieu } from "@/lib/previsions";

/**
 * Bouton cœur de la page Prévisions : ajoute la ville affichée aux favoris,
 * ou l'en retire. Cœur plein quand la ville est en favori, vide sinon.
 * Même apparence que les boutons ronds en verre de l'en-tête mobile.
 *
 * Limite atteinte : le bouton reste focalisable (aria-disabled) et son
 * libellé explique pourquoi l'ajout est impossible.
 */
export default function BoutonFavori({ latitude, longitude, nom }: PrevisionsLieu) {
  const favoris = useFavoris();
  const actif = estFavori(favoris, { latitude, longitude });
  const limite = !actif && favoris.length >= MAX_FAVORIS;

  const label = actif
    ? `Retirer ${nom} des favoris`
    : limite
      ? `Impossible d'ajouter ${nom} : ${MAX_FAVORIS} villes favorites au maximum`
      : `Ajouter ${nom} aux favoris`;

  function basculer() {
    if (actif) retirerFavori({ latitude, longitude });
    else if (!limite) ajouterFavori({ latitude, longitude, nom });
  }

  const { classes, iconSize } = VARIANTS.icone;

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={actif}
      aria-disabled={limite || undefined}
      title={label}
      onClick={basculer}
      className={`${BASE} ${classes} aria-disabled:cursor-not-allowed aria-disabled:opacity-50`}
    >
      <Icon name="coeur" size={iconSize} fill={actif ? "currentColor" : "none"} />
    </button>
  );
}
