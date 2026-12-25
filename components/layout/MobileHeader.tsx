"use client";

import { useDictionary } from "@/components/i18n/DictionaryProvider";
import { ChoixLangueMobile } from "@/components/preferences/ChoixLangue";
import BoutonMaPosition from "@/components/ui/BoutonMaPosition";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import Logo from "@/components/ui/Logo";
import SelecteurTheme from "@/components/ui/SelecteurTheme";

type MobileHeaderProps =
  | { variant: "accueil" }
  | {
      variant: "previsions";
      /** Ex. « Montréal, QC ». */
      lieu: string;
      /** Date et heure déjà formatées, ex. « Sam. 7 nov. · 14 h 55 ». */
      date: string;
    };

/** Maquettes 390 px : 20 px des bords, 56 px du haut, 44 px de haut. */
const CONTENEUR = "px-5 pt-14 md:hidden";

/**
 * En-têtes mobiles (sous le point de rupture md, où le menu de l'en-tête desktop disparaît).
 * Chaque page affiche le sien en haut de son contenu.
 *
 * Composant client : il est aussi rendu par la frontière d'erreur de la page
 * Prévisions (app/[lang]/previsions/error.tsx), qui est un composant client.
 */
export default function MobileHeader(props: MobileHeaderProps) {
  const { entete } = useDictionary();
  if (props.variant === "accueil") {
    return (
      <header className={CONTENEUR}>
        <div className="flex h-11 items-center justify-between">
          <Logo taille="mobile" />
          <div className="flex items-center gap-2">
            {/*
              Thème : seulement sur l'accueil. L'en-tête de Prévisions n'a pas
              la place pour un bouton de plus à côté du nom de la ville.
            */}
            <SelecteurTheme taille="mobile" />
            <ChoixLangueMobile />
            {/* Message de refus ou d'échec affiché sous l'en-tête. */}
            <BoutonMaPosition apparence="rond" />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={CONTENEUR}>
      {/*
        Colonnes latérales de même largeur : le lieu reste centré sur l'écran.
        Deux boutons à droite (44 + 8 + 44 px = 6rem).
      */}
      <div className="grid h-11 grid-cols-[6rem_minmax(0,1fr)_6rem] items-center gap-3">
        <ButtonLink href="/" icon="retour" label={entete.retourAccueil} />
        <div className="flex min-w-0 flex-col items-center gap-0.5 text-center">
          <p className="w-full truncate text-[17px] font-semibold text-encre">{props.lieu}</p>
          <p className="w-full truncate text-xs text-encre-douce">{props.date}</p>
        </div>
        <div className="flex items-center justify-end gap-2">
          <ChoixLangueMobile />
          {/* Action branchée avec la recherche de ville. */}
          <Button icon="recherche" label={entete.rechercherVille} />
        </div>
      </div>
    </header>
  );
}
