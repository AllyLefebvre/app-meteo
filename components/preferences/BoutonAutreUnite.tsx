"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useDictionary } from "@/components/i18n/DictionaryProvider";
import { ecrireCookie } from "@/lib/cookies";
import type { Units } from "@/lib/i18n/config";
import { interpoler } from "@/lib/i18n/dictionary";
import { UNITS_COOKIE } from "@/lib/units/preference";

type BoutonAutreUniteProps = {
  /** La température dans l'autre unité, déjà formatée : « 31°F ». */
  valeur: string;
  /** Unités à appliquer au clic. */
  cible: Units;
};

/**
 * Température dans l'autre unité, sous le degré de la carte Météo actuelle
 * (WMC-51). Un clic passe toute la page dans cette unité : le choix est
 * retenu dans un cookie, puis la page est régénérée côté serveur (la météo
 * vient du cache, sans nouvel appel à Open-Meteo).
 *
 * Le nom accessible commence par la valeur affichée (« 31°F, afficher en
 * °F ») : une commande vocale peut viser ce qui est écrit à l'écran.
 */
export default function BoutonAutreUnite({ valeur, cible }: BoutonAutreUniteProps) {
  const { preferences } = useDictionary();
  const router = useRouter();
  const [enCours, startTransition] = useTransition();
  const label = interpoler(preferences.afficherEn, {
    valeur,
    unite: cible === "imperial" ? "°F" : "°C",
  });

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-busy={enCours || undefined}
      onClick={() => {
        ecrireCookie(UNITS_COOKIE, cible);
        startTransition(() => router.refresh());
      }}
      // Zone de clic agrandie (padding), compensée par une marge négative
      // pour que le texte reste à sa place.
      className={[
        "-mt-1.5 cursor-pointer rounded-md p-1.5 font-semibold tracking-normal whitespace-nowrap text-encre-douce transition",
        "decoration-2 underline-offset-4 hover:text-encre hover:underline",
        "focus-visible:outline-2 focus-visible:outline-encre",
        enCours ? "opacity-60" : "",
      ].join(" ")}
    >
      {valeur}
    </button>
  );
}
