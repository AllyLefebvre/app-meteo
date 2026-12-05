import LigneJour from "@/components/previsions/LigneJour";
import Card from "@/components/ui/Card";
import { echelleSemaine, positionBarre } from "@/lib/barre-temperatures";
import { createFormatter, getDateParts } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { getUnits } from "@/lib/units/server";
import type { WeatherData } from "@/lib/weather";
import { getConditionLabel } from "@/lib/weather/conditions";

type SeptProchainsJoursProps = {
  meteo: WeatherData;
};

/**
 * Bloc « 7 prochains jours » de la page Prévisions (maquettes 6:488 et 8:624) :
 * une ligne par jour, noms complets en desktop et abrégés en mobile.
 * L'échelle de la barre (min et max de la semaine) est calculée une fois.
 */
export default async function SeptProchainsJours({ meteo }: SeptProchainsJoursProps) {
  const { daily, location } = meteo;
  const locale = await getLocale();
  const textes = (await getDictionary(locale)).previsions.septJours;
  // Unités choisies par l'utilisateur, sinon celles de la langue (WMC-51).
  const f = createFormatter({ locale, units: await getUnits(), timeZone: location.timezone });
  const { labels } = f;
  const echelle = echelleSemaine(daily);

  return (
    <section aria-label={textes.titre}>
      <Card
        variant="verre-fort"
        arrondi="bloc"
        className="min-h-[393px] p-5 md:min-h-[440px] md:p-7"
      >
        <h2 className="text-lg font-semibold md:text-[22px]">{textes.titre}</h2>
        <ul className="mt-3 flex flex-col md:mt-4">
          {daily.map((jour, index) => {
            // daily[0] est aujourd'hui dans le fuseau de la ville (voir WeatherData).
            const { weekday } = getDateParts(jour.date, location.timezone);
            return (
              <li key={jour.date} className="flex min-h-11 flex-col justify-center md:min-h-12">
                <LigneJour
                  jour={index === 0 ? labels.today : labels.days[weekday]}
                  jourCourt={index === 0 ? labels.todayShort : labels.daysShort[weekday]}
                  icon={jour.condition.icon}
                  condition={getConditionLabel(jour.condition.code, locale)}
                  pluie={f.percent(jour.precipitationProbability)}
                  min={f.temperature(jour.min)}
                  max={f.temperature(jour.max)}
                  barre={positionBarre(jour, echelle)}
                  libelles={textes}
                />
              </li>
            );
          })}
        </ul>
      </Card>
    </section>
  );
}
