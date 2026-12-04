import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import type { ConseilsReponse } from "@/lib/conseils/types";
import { getDictionary } from "@/lib/i18n/server";

/** Hauteur de la maquette (6:197 et 8:458), réservée aussi pendant le chargement. */
const HAUTEUR = "min-h-[132px] md:min-h-[167px]";


type ResumeIAProps = {
  /** Demande de conseils lancée par la page, partagée avec le bloc Conseils Whimcast. */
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
  const textes = (await getDictionary()).previsions.resumeIA;
  let reponse: ConseilsReponse;
  try {
    reponse = await conseils;
  } catch (erreur) {
    console.error("[resume-ia] résumé indisponible", erreur);
    return null;
  }

  return (
    <section aria-labelledby="resume-ia-titre">
      <Card variant="sombre" arrondi="bloc" className={`${HAUTEUR} p-5 md:p-7`}>
        <h2
          id="resume-ia-titre"
          className="flex items-center gap-2 text-xs font-semibold tracking-wide text-chaud-fort uppercase"
        >
          <Icon name="etincelles" size={16} strokeWidth={2.5} />
          {textes.titre}
        </h2>
        {/* Texte généré : dans la langue de la réponse, pas forcément celle de la page. */}
        <p
          lang={reponse.langue}
          className="mt-3 text-[15px] leading-[22px] md:mt-4 md:text-lg md:leading-7"
        >
          {reponse.resume}
        </p>
      </Card>
    </section>
  );
}

/** Pendant le chargement : la carte sombre vide qui pulse, à la même hauteur. */
export async function ResumeIAChargement() {
  const textes = (await getDictionary()).previsions.resumeIA;
  return (
    <div role="status">
      <span className="sr-only">{textes.chargement}</span>
      <Card
        variant="sombre"
        arrondi="bloc"
        aria-hidden
        className={`${HAUTEUR} animate-pulse motion-reduce:animate-none`}
      />
    </div>
  );
}
