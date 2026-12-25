"use client";

import { useDictionary } from "@/components/i18n/DictionaryProvider";
import LienLocal from "@/components/i18n/LienLocal";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import { useFavoris } from "@/components/ui/useFavoris";
import { retirerFavori } from "@/lib/favoris";
import { interpoler } from "@/lib/i18n/dictionary";
import { lienPrevisions } from "@/lib/previsions";

/*
 * Section « Mes villes » de l'accueil : une carte par ville favorite, qui
 * ouvre sa page Prévisions, avec un bouton pour la retirer. Même disposition
 * que les villes populaires, placée au-dessus d'elles. Masquée tant qu'il n'y
 * a aucun favori (et toujours au rendu serveur : les favoris ne sont lus
 * qu'après le montage).
 */
export default function MesVilles() {
  const favoris = useFavoris();
  const { accueil, favoris: textes } = useDictionary();
  if (favoris.length === 0) return null;

  return (
    <section aria-labelledby="mes-villes-titre" className="flex w-full flex-col gap-[14px]">
      <h2
        id="mes-villes-titre"
        className="text-xs font-semibold text-encre-douce uppercase md:text-center"
      >
        {accueil.mesVilles}
      </h2>
      <ul className="flex flex-col gap-3 md:flex-row md:flex-wrap md:justify-center md:gap-4">
        {favoris.map((favori) => (
          <li key={`${favori.latitude},${favori.longitude}`}>
            <Card
              arrondi="puce"
              interactive
              className="flex h-[78px] w-full items-center md:w-auto md:min-w-[220px] md:max-w-[320px]"
            >
              <LienLocal
                href={lienPrevisions(favori)}
                className="flex h-full min-w-0 flex-1 items-center gap-[14px] rounded-puce py-4 pl-5 outline-none"
              >
                <Icon name="coeur" size={24} fill="currentColor" className="shrink-0 dark:text-titre-bloc" />
                <span className="truncate text-base leading-6 font-semibold">{favori.nom}</span>
              </LienLocal>
              <button
                type="button"
                onClick={() => retirerFavori(favori)}
                aria-label={interpoler(textes.retirer, { nom: favori.nom })}
                title={interpoler(textes.retirer, { nom: favori.nom })}
                className="mx-3 flex size-9 shrink-0 items-center justify-center rounded-full text-encre-douce transition-colors hover:bg-verre-survol hover:text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre"
              >
                <Icon name="fermer" size={18} />
              </button>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
