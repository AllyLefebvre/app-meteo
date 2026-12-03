import type { Units } from "@/lib/i18n/config";
import {
  formatDayName,
  formatDayNameShort,
  formatHourLabel,
  formatLongDateTime,
  formatShortDateTime,
  formatTime,
} from "./date";
import type { DateInput } from "./date-parts";
import { getLocaleData, type FormatLocale, type LocaleData } from "./locales";
import {
  formatDecimal,
  formatDistance,
  formatPercent,
  formatPrecipitation,
  formatPressure,
  formatWindSpeed,
} from "./mesures";
import { formatTemperature } from "./temperature";

export type FormatterOptions = {
  locale: FormatLocale;
  units: Units;
  /** Fuseau IANA de la ville consultée, ex. « America/Toronto ». */
  timeZone: string;
  /**
   * Instant de référence pour « Aujourd'hui » et « Maint. » (maintenant par
   * défaut). Passer la même valeur au rendu serveur et client pour éviter un
   * écart d'hydratation.
   */
  now?: Date;
};

export type Formatter = {
  locale: FormatLocale;
  units: Units;
  timeZone: string;
  /** Libellés et noms de la langue (jours, mois, « Aujourd'hui »…). */
  labels: LocaleData;

  time: (input: DateInput) => string;
  hourLabel: (input: DateInput) => string;
  longDateTime: (input: DateInput) => string;
  shortDateTime: (input: DateInput) => string;
  dayName: (input: DateInput) => string;
  dayNameShort: (input: DateInput) => string;

  decimal: (value: number, maxDecimals?: number) => string;
  /** Les mesures reçoivent les données en métrique et les affichent selon `units`. */
  temperature: (celsius: number) => string;
  windSpeed: (kmh: number) => string;
  percent: (percent: number) => string;
  pressure: (hpa: number) => string;
  distance: (meters: number) => string;
  precipitation: (mm: number) => string;
};

/**
 * Point d'entrée unique du formatage : les composants reçoivent un
 * `Formatter` et n'ont à connaître ni la langue, ni les unités, ni le fuseau.
 *
 * ```ts
 * const f = createFormatter({ locale: "en-US", units: "imperial", timeZone: "America/New_York" });
 * f.longDateTime("2026-11-07T14:55"); // « Saturday, November 7 · 2:55 PM »
 * ```
 *
 * Les mesures reçoivent les données en métrique (°C, km/h, hPa, mètres, mm)
 * et les affichent en métrique ou en impérial selon `units`.
 */
export function createFormatter({ locale, units, timeZone, now }: FormatterOptions): Formatter {
  const labels = getLocaleData(locale);
  // Valide le fuseau dès la création (RangeError si inconnu).
  new Intl.DateTimeFormat("en-US", { timeZone });

  const dateOptions = { locale, timeZone };
  const relativeOptions = { locale, timeZone, now };
  const measureOptions = { locale, units };

  return {
    locale,
    units,
    timeZone,
    labels,

    time: (input) => formatTime(input, dateOptions),
    hourLabel: (input) => formatHourLabel(input, relativeOptions),
    longDateTime: (input) => formatLongDateTime(input, dateOptions),
    shortDateTime: (input) => formatShortDateTime(input, dateOptions),
    dayName: (input) => formatDayName(input, relativeOptions),
    dayNameShort: (input) => formatDayNameShort(input, relativeOptions),

    decimal: (value, maxDecimals) => formatDecimal(value, locale, maxDecimals),
    temperature: (celsius) => formatTemperature(celsius, units),
    windSpeed: (kmh) => formatWindSpeed(kmh, measureOptions),
    percent: formatPercent,
    pressure: (hpa) => formatPressure(hpa, measureOptions),
    distance: (meters) => formatDistance(meters, measureOptions),
    precipitation: (mm) => formatPrecipitation(mm, measureOptions),
  };
}
