import { notFound } from "next/navigation";

/*
 * Toute URL inconnue sous une langue (« /en-us/inconnue ») : affiche la page
 * 404 de la langue (app/[lang]/not-found.tsx), dans la mise en page du site.
 * Sans cette route, Next afficherait sa page 404 par défaut, en anglais.
 */

/** Aucune page générée à l'avance : chaque URL inconnue est traitée à la demande. */
export const dynamicParams = true;

export default function Introuvable() {
  notFound();
}
