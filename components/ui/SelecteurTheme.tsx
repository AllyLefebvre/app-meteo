"use client";

import { useSyncExternalStore } from "react";
import { useDictionary } from "@/components/i18n/DictionaryProvider";
import Icon from "@/components/ui/Icon";
import { appliquerTheme, estTheme, THEME_CLE, type Theme } from "@/lib/theme";

/*
 * Thème enregistré, partagé par tous les interrupteurs de la page (desktop et
 * mobile). Gardé en mémoire : si localStorage est bloqué, le choix vaut
 * quand même pour la visite en cours.
 */
let themeCourant: Theme | null = null;
const abonnes = new Set<() => void>();
const REQUETE_SOMBRE = "(prefers-color-scheme: dark)";

function lireTheme(): Theme {
  if (themeCourant) return themeCourant;
  try {
    const valeur = window.localStorage.getItem(THEME_CLE);
    themeCourant = estTheme(valeur) ? valeur : "systeme";
  } catch {
    themeCourant = "systeme";
  }
  return themeCourant;
}

/** Thème réellement affiché : le choix enregistré, sinon celui de l'appareil. */
function estSombre(): boolean {
  const theme = lireTheme();
  if (theme === "systeme") return window.matchMedia(REQUETE_SOMBRE).matches;
  return theme === "sombre";
}

function choisir(theme: Theme): void {
  themeCourant = theme;
  appliquerTheme(theme);
  try {
    if (theme === "systeme") window.localStorage.removeItem(THEME_CLE);
    else window.localStorage.setItem(THEME_CLE, theme);
  } catch {
    // Stockage bloqué : le thème s'applique sans être retenu.
  }
  abonnes.forEach((rappel) => rappel());
}

function abonner(rappel: () => void): () => void {
  abonnes.add(rappel);
  // Choix fait dans un autre onglet.
  const surStockage = (event: StorageEvent) => {
    if (event.key !== THEME_CLE && event.key !== null) return;
    themeCourant = null;
    appliquerTheme(lireTheme());
    rappel();
  };
  // Sans choix enregistré, l'interrupteur suit l'appareil en direct.
  const media = window.matchMedia(REQUETE_SOMBRE);
  window.addEventListener("storage", surStockage);
  media.addEventListener("change", rappel);
  return () => {
    abonnes.delete(rappel);
    window.removeEventListener("storage", surStockage);
    media.removeEventListener("change", rappel);
  };
}

type SelecteurThemeProps = {
  /** desktop : 52 px de haut comme le menu (44 px sur tablette) · mobile : 44 px, comme les boutons ronds. */
  taille?: "desktop" | "mobile";
};

/**
 * Interrupteur clair / sombre (WMC-57) : soleil à gauche, lune à droite, la
 * pastille glisse vers le thème affiché. Motif ARIA « switch » : un bouton
 * role="switch" dont aria-checked indique le mode sombre ; Espace ou Entrée
 * bascule.
 *
 * Sans choix enregistré, il suit l'appareil. Un clic force Clair ou Sombre,
 * retenu dans localStorage et déjà appliqué avant l'affichage par le script
 * du <head> (lib/theme.ts).
 */
export default function SelecteurTheme({ taille = "desktop" }: SelecteurThemeProps) {
  const { theme: textes } = useDictionary();
  // null au rendu serveur et à l'hydratation : on ne connaît pas encore le thème.
  const sombre = useSyncExternalStore<boolean | null>(abonner, estSombre, () => null);

  const dimensions =
    taille === "desktop"
      ? // Tablette (md) : format compact, pour que l'en-tête tienne à 768 px.
        {
          piste: "h-11 w-[80px] p-1 lg:h-[52px] lg:w-[96px] lg:p-1.5",
          pastille: "size-9 lg:size-10",
          decalage: "translate-x-[36px] lg:translate-x-[44px]",
          icone: 20,
        }
      : { piste: "h-11 w-[80px] p-1", pastille: "size-9", decalage: "translate-x-[36px]", icone: 18 };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={sombre ?? false}
      aria-label={textes.interrupteur}
      title={textes.interrupteur}
      onClick={() => choisir(sombre ? "clair" : "sombre")}
      className={[
        "relative inline-flex shrink-0 cursor-pointer items-center rounded-full",
        "border border-verre-bordure bg-verre text-encre shadow-verre backdrop-blur-verre",
        "transition-colors hover:bg-verre-fort",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre",
        dimensions.piste,
      ].join(" ")}
    >
      {/* Pastille : cachée tant que le thème n'est pas connu, pour ne pas sauter. */}
      <span
        aria-hidden="true"
        className={[
          "absolute rounded-full bg-bloc-sombre shadow-verre",
          "transition-transform duration-200 ease-out motion-reduce:transition-none",
          dimensions.pastille,
          sombre ? dimensions.decalage : "translate-x-0",
          sombre === null ? "opacity-0" : "opacity-100",
        ].join(" ")}
      />
      <span aria-hidden="true" className="relative z-10 flex w-full items-center justify-between">
        <span
          className={`flex ${dimensions.pastille} items-center justify-center transition-colors ${
            sombre === false ? "text-chaud-fort" : "text-encre-douce"
          }`}
        >
          <Icon name="soleil" size={dimensions.icone} />
        </span>
        <span
          className={`flex ${dimensions.pastille} items-center justify-center transition-colors ${
            sombre ? "text-chaud-fort" : "text-encre-douce"
          }`}
        >
          <Icon name="lune" size={dimensions.icone} />
        </span>
      </span>
    </button>
  );
}
