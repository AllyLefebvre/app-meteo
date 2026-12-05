import CarteStat from "@/components/previsions/CarteStat";
import { createFormatter } from "@/lib/format";
import { getShortLanguage } from "@/lib/i18n/config";
import { interpoler } from "@/lib/i18n/dictionary";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { getUnits } from "@/lib/units/server";
import { getDerivedLabels, getDerivedStats, type WeatherData } from "@/lib/weather";

type DetailsDuMomentProps = {
  meteo: WeatherData;
};

/** Applique un format seulement si la valeur existe. */
function siPresent(valeur: number | null, format: (n: number) => string): string | null {
  return valeur === null ? null : format(valeur);
}

/**
 * Bloc « Détails du moment » de la page Prévisions (maquettes 6:203 et 8:576).
 * Desktop : 6 cartes sur 2 colonnes. Mobile : 4 cartes, sans Ressenti ni
 * Lever / coucher (déjà dans Météo actuelle et absents de la maquette mobile).
 * Une mesure manquante affiche un tiret, sans note.
 */
export default async function DetailsDuMoment({ meteo }: DetailsDuMomentProps) {
  const { current, location } = meteo;
  const locale = await getLocale();
  const textes = (await getDictionary(locale)).previsions.details;
  const libelles = getDerivedLabels(getDerivedStats(meteo), getShortLanguage(locale));
  // Unités choisies par l'utilisateur, sinon celles de la langue (WMC-51).
  const f = createFormatter({ locale, units: await getUnits(), timeZone: location.timezone });
  const rafales = siPresent(current.windGusts, f.windSpeed);
  const rosee = siPresent(current.dewPoint, f.temperature);

  return (
    <section aria-label={textes.titre}>
      <h2 className="text-lg font-semibold md:text-[22px]">{textes.titre}</h2>
      <dl className="mt-3 grid grid-cols-2 gap-3 md:mt-4 md:gap-4">
        <CarteStat
          icon="vent"
          titre={textes.vent}
          valeur={f.windSpeed(current.windSpeed)}
          note={rafales && interpoler(textes.rafales, { valeur: rafales })}
          noteCourte={rafales && interpoler(textes.rafalesCourt, { valeur: rafales })}
        />
        <CarteStat
          icon="goutte"
          titre={textes.humidite}
          valeur={siPresent(current.humidity, f.percent)}
          note={rosee && interpoler(textes.rosee, { valeur: rosee })}
          noteCourte={rosee && interpoler(textes.roseeCourt, { valeur: rosee })}
        />
        <CarteStat
          icon="thermometre"
          titre={textes.ressenti}
          valeur={f.temperature(current.feelsLike)}
          note={libelles.feelsLike}
          desktopSeulement
        />
        <CarteStat
          icon="oeil"
          titre={textes.visibilite}
          valeur={siPresent(current.visibility, f.distance)}
          note={libelles.visibility}
        />
        <CarteStat
          icon="pression"
          titre={textes.pression}
          valeur={siPresent(current.pressure, f.pressure)}
          note={libelles.pressureTrend}
        />
        <CarteStat
          icon="lever-soleil"
          titre={textes.leverCoucher}
          valeur={f.time(current.sunrise)}
          note={interpoler(textes.coucher, { heure: f.time(current.sunset) })}
          desktopSeulement
        />
      </dl>
    </section>
  );
}
