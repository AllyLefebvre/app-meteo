import BoutonAutreUnite from "@/components/preferences/BoutonAutreUnite";
import BoutonFavori from "@/components/previsions/BoutonFavori";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import { createFormatter, formatTemperature } from "@/lib/format";
import { interpoler } from "@/lib/i18n/dictionary";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { getUnits } from "@/lib/units/server";
import type { PrevisionsLieu } from "@/lib/previsions";
import type { WeatherData } from "@/lib/weather";
import { getConditionLabel } from "@/lib/weather/conditions";

type MeteoActuelleProps = {
  /** Lieu affiché (nom, ex. « Montréal, QC », et coordonnées pour les favoris). */
  lieu: PrevisionsLieu;
  meteo: WeatherData;
};

/**
 * En très grand, le trait d'union de « -12° » paraît court et haut : on
 * affiche le vrai signe moins (U+2212), lu « moins » par les lecteurs d'écran.
 */
function avecSigneMoins(texte: string): string {
  return texte.replace("-", "−");
}

/**
 * Place gardée à côté de la température : l'icône (56 px + 16 px d'écart),
 * plus une marge pour l'autre unité, qui dépasse un peu sous le degré.
 */
const RESERVE_ICONE = 72 + 16;

/**
 * Largeur approximative de la température, en multiples de sa taille de
 * police (mesurée : « 12° » ≈ 1,45, « −12° » ≈ 1,95, « −40° » ≈ 2,2), avec
 * une marge.
 */
function largeurEnEm(texte: string): number {
  return texte.length * 0.58;
}

/**
 * Bloc « Météo actuelle » de la page Prévisions (maquettes 6:178 et 8:446) :
 * lieu et date (desktop), température, icône, condition, puis ressenti,
 * maximum et minimum du jour.
 *
 * Le bouton cœur (favoris) est dans la carte : en haut à droite en desktop,
 * sur la ligne du lieu ; en bas à droite en mobile, où le haut de la carte
 * est occupé par la température et l'icône.
 */
export default async function MeteoActuelle({ lieu, meteo }: MeteoActuelleProps) {
  const { nom } = lieu;
  const { current, location } = meteo;
  const locale = await getLocale();
  const { previsions } = await getDictionary(locale);
  const textes = previsions.meteoActuelle;
  // Unités choisies par l'utilisateur, sinon celles de la langue (WMC-51).
  const units = await getUnits();
  const f = createFormatter({ locale, units, timeZone: location.timezone });
  const date = f.longDateTime(current.time);
  const temperature = avecSigneMoins(f.temperature(current.temperature));
  // La même température dans l'autre unité, en petit : « 30°F » ou « −1°C ».
  const autresUnites = units === "metric" ? "imperial" : "metric";
  const temperatureAutre = `${avecSigneMoins(formatTemperature(current.temperature, autresUnites))}${
    autresUnites === "imperial" ? "F" : "C"
  }`;
  const details = [
    interpoler(textes.ressenti, { valeur: f.temperature(current.feelsLike) }),
    interpoler(textes.max, { valeur: f.temperature(current.max) }),
    interpoler(textes.min, { valeur: f.temperature(current.min) }),
  ];

  return (
    <section aria-label={textes.titre}>
      <Card
        variant="verre-fort"
        arrondi="bloc"
        className="relative min-h-[227px] p-6 md:min-h-[355px] md:p-8"
      >
        {/*
          En mobile, le lieu et la date sont déjà dans l'en-tête. Sur tablette,
          la carte est étroite : la date passe sous le lieu. En desktop large,
          ils sont sur la même ligne (maquette). À droite, la place du cœur.
        */}
        <div className="hidden min-h-11 flex-col items-start justify-center gap-1 md:flex md:pr-14 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
          <p className="flex w-full min-w-0 items-center gap-2 text-[22px] font-semibold lg:w-auto">
            <Icon name="position" size={20} className="shrink-0" />
            <span className="truncate">{nom}</span>
          </p>
          <time dateTime={current.time} className="text-[15px] text-encre-douce lg:shrink-0">
            {date}
          </time>
        </div>

        <div className="@container flex items-center justify-between gap-4 md:mt-2">
          {/*
            Taille de la maquette (104 px mobile, 120 px tablette, 160 px
            desktop large), réduite si la température ne tient pas à côté
            d'une icône d'au moins 56 px : « −40° » ou « 104° » sont environ
            50 % plus larges que « 12° ».
          */}
          <p
            className="relative shrink-0 leading-none font-bold tracking-tight [--taille-max:104px] md:[--taille-max:120px] lg:[--taille-max:160px]"
            style={{
              fontSize: `min(var(--taille-max), calc((100cqi - ${RESERVE_ICONE}px) / ${largeurEnEm(temperature)}))`,
            }}
          >
            {temperature}
            {/*
              Lettre de l'unité, invisible : affichée sans lettre comme le reste
              de la page, la température est lue « −1°C » par les lecteurs
              d'écran, qui ne voient pas que l'autre valeur est en °F.
            */}
            <span className="sr-only">{units === "metric" ? "C" : "F"}</span>
            {/*
              Autre unité, en petit sous le degré (dans l'espace libre à droite
              du dernier chiffre) ; un clic passe la page dans cette unité.
              Point d'ancrage au centre du degré, en em de la grande
              température (il garde sa taille de police) ; le bouton, plus
              petit, est centré sur ce point.
            */}
            <span className="absolute top-[60%] right-[0.2em] w-0">
              <span className="absolute left-0 -translate-x-1/2 text-base md:text-lg">
                <BoutonAutreUnite valeur={temperatureAutre} cible={autresUnites} />
              </span>
            </span>
          </p>
          {/*
            L'icône prend la place laissée par la température : au moins 56 px,
            au plus 84 px en mobile et 132 px en desktop large.
          */}
          <span className="flex min-w-14 flex-1 justify-end">
            <Icon
              name={current.condition.icon}
              size={132}
              strokeWidth={3}
              className="h-auto w-full max-w-[84px] lg:max-w-[132px]"
            />
          </span>
        </div>

        <p className="mt-1 text-[22px] leading-tight font-semibold text-balance md:text-[26px]">
          {getConditionLabel(current.condition.code, locale)}
        </p>
        {/* Sur un écran étroit, la ligne passe à la ligne entre deux valeurs. */}
        <ul className="mt-2 flex flex-wrap gap-x-2 pr-14 text-sm text-encre-douce md:pr-0 md:text-base">
          {details.map((texte, index) => (
            <li key={texte} className="flex gap-x-2">
              {index > 0 && <span aria-hidden>·</span>}
              {texte}
            </li>
          ))}
        </ul>

        <div className="absolute right-5 bottom-5 md:top-8 md:right-8 md:bottom-auto">
          <BoutonFavori {...lieu} />
        </div>
      </Card>
    </section>
  );
}
