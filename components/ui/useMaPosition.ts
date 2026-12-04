"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useDictionary } from "@/components/i18n/DictionaryProvider";
import {
  ErreurGeolocalisation,
  obtenirPosition,
  type RaisonGeolocalisation,
} from "@/lib/geolocalisation";
import { localizePath } from "@/lib/i18n/routing";
import { useLocale } from "@/lib/i18n/useLocale";
import { lienPrevisions } from "@/lib/previsions";

/*
 * Textes : section `maPosition` des dictionnaires. Messages d'erreur
 * provisoires, en attendant la maquette des états (WMC-36).
 *
 * `nomLieu` est le nom affiché sur la page Prévisions. Aucun géocodage
 * inverse n'est disponible pour trouver la ville ; « Ma position » se lit
 * mieux que des coordonnées. Limite : un lien partagé affichera aussi « Ma
 * position », dans la langue de la personne qui l'a créé.
 */

type Etat =
  | { type: "repos" }
  | { type: "localisation" }
  | { type: "erreur"; raison: RaisonGeolocalisation };

/**
 * Action « Utiliser ma position » : demande la position au navigateur, puis
 * ouvre la page Prévisions de cet endroit. Partagée par le lien sous la barre
 * de recherche et le bouton de l'en-tête mobile (BoutonMaPosition).
 */
export function useMaPosition() {
  const router = useRouter();
  const locale = useLocale();
  const { maPosition } = useDictionary();
  const [etat, setEtat] = useState<Etat>({ type: "repos" });
  const [navigation, demarrerNavigation] = useTransition();

  // Le chargement reste affiché jusqu'à l'ouverture de la page Prévisions.
  const enCours = etat.type === "localisation" || navigation;
  const message = etat.type === "erreur" ? maPosition.erreurs[etat.raison] : "";

  async function demander() {
    if (enCours) return;

    setEtat({ type: "localisation" });
    try {
      const { latitude, longitude } = await obtenirPosition();
      setEtat({ type: "repos" });
      demarrerNavigation(() => {
        // Seul usage de la position : l'URL de la page Prévisions (arrondie à 4 décimales).
        router.push(
          localizePath(locale, lienPrevisions({ latitude, longitude, nom: maPosition.nomLieu })),
        );
      });
    } catch (erreur) {
      const raison = erreur instanceof ErreurGeolocalisation ? erreur.raison : "indisponible";
      if (!(erreur instanceof ErreurGeolocalisation)) console.error("[ma position]", erreur);
      setEtat({ type: "erreur", raison });
    }
  }

  return { enCours, message, demander, libelle: enCours ? maPosition.enCours : maPosition.action };
}
