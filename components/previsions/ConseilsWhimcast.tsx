import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import type { ConseilsReponse } from "@/lib/conseils/types";
import { getDictionary } from "@/lib/i18n/server";

/** Hauteur de la maquette desktop (6:632), réservée aussi pendant le chargement. */
const HAUTEUR = "md:min-h-[440px]";


/** Les 4 encadrés, dans l'ordre de la maquette ; libellés dans les dictionnaires. */
const ENCADRES = ["tenue", "sortie", "parapluie", "semaine"] as const satisfies readonly (
  keyof ConseilsReponse["conseils"]
)[];

type ConseilsWhimcastProps = {
  /** Demande de conseils lancée par la page, partagée avec le Résumé IA. */
  conseils: Promise<ConseilsReponse>;
};

/**
 * Bloc « Conseils Whimcast » de la page Prévisions. Composant serveur
 * asynchrone : à placer dans un <Suspense fallback={<ConseilsWhimcastChargement />}>.
 *
 * Desktop : maquette 6:632. Mobile (pas de maquette) : dernier bloc de la
 * colonne, après « 7 prochains jours » (décision consignée sur WMC-34).
 * Comme le Résumé IA, le bloc disparaît seulement si la demande échoue
 * complètement ; une réponse de repli est affichée.
 */
export default async function ConseilsWhimcast({ conseils }: ConseilsWhimcastProps) {
  const textes = (await getDictionary()).previsions.conseils;
  let reponse: ConseilsReponse;
  try {
    reponse = await conseils;
  } catch (erreur) {
    console.error("[conseils-whimcast] conseils indisponibles", erreur);
    return null;
  }

  return (
    <section aria-labelledby="conseils-titre">
      <Card variant="verre-fort" arrondi="bloc" className={`${HAUTEUR} p-5 md:p-7`}>
        <h2
          id="conseils-titre"
          className="flex items-center gap-2 text-lg font-semibold md:text-[22px]"
        >
          <Icon name="etincelles" size={20} className="text-accent" />
          {textes.titre}
        </h2>
        <dl className="mt-4 flex flex-col gap-3 md:mt-5">
          {ENCADRES.map((cle) => (
            <div key={cle} className="rounded-2xl bg-white/45 px-4 py-3.5">
              <dt className="text-[11px] font-medium tracking-wide text-encre-douce uppercase">
                {textes[cle]}
              </dt>
              <dd lang={reponse.langue} className="mt-1 text-base leading-6 font-medium">
                {reponse.conseils[cle]}
              </dd>
            </div>
          ))}
        </dl>
      </Card>
    </section>
  );
}

/** Pendant le chargement : la carte vide qui pulse, à la même hauteur. */
export async function ConseilsWhimcastChargement() {
  const textes = (await getDictionary()).previsions.conseils;
  return (
    <div role="status">
      <span className="sr-only">{textes.chargement}</span>
      <Card
        variant="verre-fort"
        arrondi="bloc"
        aria-hidden
        className={`min-h-[360px] ${HAUTEUR} animate-pulse motion-reduce:animate-none`}
      />
    </div>
  );
}
