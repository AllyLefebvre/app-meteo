import BlocAVenir from "@/components/previsions/BlocAVenir";
import PrevisionsCadre from "@/components/previsions/PrevisionsCadre";
import PrevisionsGrille from "@/components/previsions/PrevisionsGrille";
import { getDictionary } from "@/lib/i18n/server";

/**
 * Chargement de la page Prévisions : la grille de la page, avec des cartes
 * vides qui pulsent. Version provisoire, en attendant la maquette (WMC-36).
 */
export default async function ChargementPrevisions() {
  const { previsions } = await getDictionary();
  return (
    <PrevisionsCadre lieu={previsions.chargement} date="">
      <p role="status" className="sr-only">
        {previsions.chargementAnnonce}
      </p>
      <PrevisionsGrille
        actuelle={
          <BlocAVenir
            chargement
            titre={previsions.meteoActuelle.titre}
            variant="verre-fort"
            hauteur="min-h-[227px] md:min-h-[355px]"
          />
        }
        resume={
          <BlocAVenir
            chargement
            titre={previsions.resumeIA.titre}
            variant="sombre"
            hauteur="min-h-[132px] md:min-h-[167px]"
          />
        }
        details={
          <BlocAVenir
            chargement
            titre={previsions.details.titre}
            hauteur="min-h-[287px] md:min-h-[473px]"
          />
        }
        heures={
          <BlocAVenir chargement titre={previsions.heureParHeure.titre} hauteur="min-h-[184px] md:min-h-[191px]" />
        }
        jours={
          <BlocAVenir
            chargement
            titre={previsions.septJours.titre}
            variant="verre-fort"
            hauteur="min-h-[393px] md:min-h-[440px]"
          />
        }
        conseils={
          <BlocAVenir
            chargement
            titre={previsions.conseils.titre}
            variant="verre-fort"
            hauteur="min-h-[360px] md:min-h-[440px]"
          />
        }
      />
    </PrevisionsCadre>
  );
}
