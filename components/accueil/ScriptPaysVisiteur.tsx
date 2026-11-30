"use client";

import { useEffect, useRef } from "react";
import { paysVisiteur, scriptPaysVisiteur } from "@/lib/villesPopulaires";

/**
 * Pose data-pays sur l'élément parent selon le pays du visiteur.
 *
 * - Chargement complet de la page : le script en ligne s'exécute pendant la
 *   lecture du HTML, avant l'affichage des cartes.
 * - Navigation côté client (<Link>) : React ne fait jamais exécuter un
 *   <script> qu'il crée lui-même, et prévient en développement. Le script est
 *   alors rendu en text/plain (ignoré), et l'effet pose data-pays.
 *
 * Méthode recommandée par Next : guide « Preventing flash before hydration ».
 */
export default function ScriptPaysVisiteur() {
  const ref = useRef<HTMLScriptElement>(null);

  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent || parent.hasAttribute("data-pays")) return;
    const pays = paysVisiteur();
    if (pays) parent.setAttribute("data-pays", pays);
  }, []);

  return (
    <script
      ref={ref}
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: scriptPaysVisiteur() }}
    />
  );
}
