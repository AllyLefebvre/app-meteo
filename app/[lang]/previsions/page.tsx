import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import ConseilsWhimcast, {
  ConseilsWhimcastChargement,
} from "@/components/previsions/ConseilsWhimcast";
import DetailsDuMoment from "@/components/previsions/DetailsDuMoment";
import EtatErreur from "@/components/previsions/EtatErreur";
import HeureParHeure from "@/components/previsions/HeureParHeure";
import MeteoActuelle from "@/components/previsions/MeteoActuelle";
import PrevisionsCadre from "@/components/previsions/PrevisionsCadre";
import PrevisionsGrille from "@/components/previsions/PrevisionsGrille";
import ResumeIA, { ResumeIAChargement } from "@/components/previsions/ResumeIA";
import RetenirVille from "@/components/previsions/RetenirVille";
import SeptProchainsJours from "@/components/previsions/SeptProchainsJours";
import AttributionMeteo from "@/components/ui/AttributionMeteo";
import { getConseils } from "@/lib/conseils";
import { formatShortDateTime } from "@/lib/format";
import { DEFAULT_LOCALE, segmentToLocale } from "@/lib/i18n/config";
import { interpoler } from "@/lib/i18n/dictionary";
import { localizePath } from "@/lib/i18n/routing";
import { alternatesPour } from "@/lib/i18n/seo";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { lienPrevisions, lirePrevisionsParams } from "@/lib/previsions";
import { getWeather, isWeatherError, type WeatherData } from "@/lib/weather";

type PrevisionsProps = PageProps<"/[lang]/previsions">;

export async function generateMetadata({ searchParams }: PrevisionsProps): Promise<Metadata> {
  const locale = await getLocale();
  const { meta } = await getDictionary(locale);
  const lieu = lirePrevisionsParams(await searchParams, locale);
  if (!lieu) return { title: meta.previsions };
  return {
    title: interpoler(meta.previsionsVille, { ville: lieu.nom }),
    description: interpoler(meta.descriptionPrevisions, { ville: lieu.nom }),
    // Chaque ville est une page distincte : la canonique et les versions
    // gardent ses paramètres, normalisés (coordonnées à 4 décimales).
    alternates: alternatesPour(locale, lienPrevisions(lieu)),
  };
}

/** Charge la météo ; null si le service est indisponible (erreur prévue). */
async function chargerMeteo(latitude: number, longitude: number): Promise<WeatherData | null> {
  try {
    return await getWeather({ latitude, longitude });
  } catch (error) {
    if (isWeatherError(error)) {
      console.error(`[previsions] ${error.code}`, error.message, error.cause ?? "");
      return null;
    }
    // Erreur inattendue : affichée par app/[lang]/previsions/error.tsx.
    throw error;
  }
}

/**
 * Page Prévisions : /fr-ca/previsions?lat=45.5088&lon=-73.5878&nom=Montréal%2C+QC
 * (format décrit dans lib/previsions.ts).
 */
export default async function Previsions({ params, searchParams }: PrevisionsProps) {
  const locale = segmentToLocale((await params).lang) ?? DEFAULT_LOCALE;
  const { previsions } = await getDictionary(locale);
  const lieu = lirePrevisionsParams(await searchParams, locale);
  // Normalement impossible : proxy.ts redirige déjà vers la dernière ville
  // consultée. Filet de sécurité : retour à l'accueil, dans la même langue.
  if (!lieu) redirect(localizePath(locale, "/"));

  const meteo = await chargerMeteo(lieu.latitude, lieu.longitude);

  if (!meteo) {
    return (
      <PrevisionsCadre lieu={lieu.nom} date="" ville={lieu.nom}>
        <RetenirVille {...lieu} />
        <EtatErreur />
      </PrevisionsCadre>
    );
  }

  // Lancée sans attendre : la page s'affiche tout de suite et le Résumé IA
  // et les Conseils arrivent ensuite (streaming). Une seule promesse pour les
  // deux blocs : un seul appel à l'IA.
  const conseils = getConseils({
    meteo,
    coordonnees: { latitude: lieu.latitude, longitude: lieu.longitude },
    nom: lieu.nom,
    // Le Résumé IA et les Conseils ne sont générés qu'en français pour
    // l'instant (LANGUES de lib/conseils) : leur texte porte lang="fr-CA".
    langue: "fr-CA",
    unites: "metrique",
  });

  const date = formatShortDateTime(meteo.current.time, {
    locale,
    timeZone: meteo.location.timezone,
  });

  return (
    <PrevisionsCadre lieu={lieu.nom} date={date} ville={lieu.nom}>
      <h1 className="sr-only">{interpoler(previsions.titrePage, { ville: lieu.nom })}</h1>
      <RetenirVille {...lieu} />
      <PrevisionsGrille
        actuelle={<MeteoActuelle lieu={lieu} meteo={meteo} />}
        resume={
          <Suspense fallback={<ResumeIAChargement />}>
            <ResumeIA conseils={conseils} />
          </Suspense>
        }
        details={<DetailsDuMoment meteo={meteo} />}
        heures={<HeureParHeure meteo={meteo} />}
        jours={<SeptProchainsJours meteo={meteo} />}
        conseils={
          <Suspense fallback={<ConseilsWhimcastChargement />}>
            <ConseilsWhimcast conseils={conseils} />
          </Suspense>
        }
      />
      <AttributionMeteo className="mt-8 md:mt-10" />
    </PrevisionsCadre>
  );
}
