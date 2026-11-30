import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import type { ConseilsReponse } from "@/lib/conseils/types";

/** Hauteur de la maquette (6:197 et 8:458), réservée aussi pendant le chargement. */
const HAUTEUR = "min-h-[132px] md:min-h-[167px]";

const TITRE = "Résumé IA";

type ResumeIAProps = {
  /** Demande de conseils lancée par la page, partagée avec le bloc Conseils (WMC-34). */
  conseils: Promise<ConseilsReponse>;
};

/**
 * Bloc « Résumé IA » de la page Prévisions. Composant serveur asynchrone : à
 * placer dans un <Suspense fallback={<ResumeIAChargement />}> pour que le
 * reste de la page s'affiche sans attendre l'IA.
 *
 * Une réponse de repli (sans IA) est affichée comme les autres : c'est un
 * vrai résumé tiré des mêmes données. Le bloc disparaît seulement si la
 * demande échoue complètement.
 */
export default async function ResumeIA({ conseils }: ResumeIAProps) {
  let reponse: ConseilsReponse;
  try {
    reponse = await conseils;
  } catch (erreur) {
    console.error("[resume-ia] résumé indisponible", erreur);
    return null;
  }

  return (
    <section aria-labelledby="resume-ia-titre" lang={reponse.langue}>
      <Card variant="sombre" arrondi="bloc" className={`${HAUTEUR} p-5 md:p-7`}>
        <h2
          id="resume-ia-titre"
          className="flex items-center gap-2 text-xs font-semibold tracking-wide text-chaud-fort uppercase"
        >
          <Icon name="etincelles" size={16} strokeWidth={2.5} />
          {TITRE}
        </h2>
        <p className="mt-3 text-[15px] leading-[22px] md:mt-4 md:text-lg md:leading-7">
          {reponse.resume}
        </p>
      </Card>
    </section>
  );
}

/** Pendant le chargement : la carte sombre vide qui pulse, à la même hauteur. */
export function ResumeIAChargement() {
  return (
    <div role="status">
      <span className="sr-only">Chargement du résumé…</span>
      <Card
        variant="sombre"
        arrondi="bloc"
        aria-hidden
        className={`${HAUTEUR} animate-pulse motion-reduce:animate-none`}
      />
    </div>
  );
}
