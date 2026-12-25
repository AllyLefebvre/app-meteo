"use client";

import { useDictionary } from "@/components/i18n/DictionaryProvider";
import { BASE } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { useFavoris } from "@/components/ui/useFavoris";
import {
  ajouterFavori,
  estFavori,
  MAX_FAVORIS,
  retirerFavori,
} from "@/lib/favoris";
import { interpoler } from "@/lib/i18n/dictionary";
import type { PrevisionsLieu } from "@/lib/previsions";

/**
 * Bouton cœur de la carte Météo actuelle : ajoute la ville affichée aux
 * favoris, ou l'en retire. Cercle aux couleurs de la carte Résumé IA (mauve
 * foncé en clair, lavande vers rose en sombre) ; cœur vide de la couleur du
 * texte de la carte, puis plein en titre-bloc (pêche en clair, fuchsia en sombre, comme le libellé du Résumé IA)
 * quand la ville est en favori ; même couleur au survol, en aperçu.
 *
 * Limite atteinte : le bouton reste focalisable (aria-disabled) et son
 * libellé explique pourquoi l'ajout est impossible.
 */
export default function BoutonFavori({ latitude, longitude, nom }: PrevisionsLieu) {
  const favoris = useFavoris();
  const { favoris: textes } = useDictionary();
  const actif = estFavori(favoris, { latitude, longitude });
  const limite = !actif && favoris.length >= MAX_FAVORIS;

  const label = interpoler(actif ? textes.retirer : limite ? textes.limite : textes.ajouter, {
    nom,
    max: MAX_FAVORIS,
  });

  function basculer() {
    if (actif) retirerFavori({ latitude, longitude });
    else if (!limite) ajouterFavori({ latitude, longitude, nom });
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={actif}
      aria-disabled={limite || undefined}
      title={label}
      onClick={basculer}
      className={`${BASE} group size-11 rounded-full bg-bloc-sombre text-white hover:bg-bloc-sombre/85 dark:bg-linear-135 dark:from-bloc-debut dark:to-bloc-fin dark:text-sur-bloc dark:hover:brightness-95 aria-disabled:cursor-not-allowed aria-disabled:opacity-50`}
    >
      <Icon
        name="coeur"
        size={20}
        // Favori : cœur plein titre-bloc (contour et remplissage). Au survol, le
        // cœur prend cette couleur, en aperçu de l'ajout.
        fill={actif ? "currentColor" : "none"}
        className={`transition duration-200 active:scale-90 motion-reduce:transition-none ${
          actif ? "text-titre-bloc" : limite ? "" : "group-hover:fill-current group-hover:text-titre-bloc"
        }`}
      />
    </button>
  );
}
