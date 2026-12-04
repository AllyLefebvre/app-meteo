import type { Locale } from "@/lib/i18n/config";
import { enCA } from "./en-CA";
import { enUS } from "./en-US";
import { frCA } from "./fr-CA";
import type { LocaleData } from "./types";

export { NBSP, type LocaleData } from "./types";

/** Langue de formatage : les langues de l'application (`lib/i18n/config.ts`). */
export type FormatLocale = Locale;

/** Une entrée par langue : une langue manquante est une erreur de compilation. */
export const LOCALE_DATA: Record<FormatLocale, LocaleData> = {
  "fr-CA": frCA,
  "en-CA": enCA,
  "en-US": enUS,
};

export function getLocaleData(locale: FormatLocale): LocaleData {
  const data = LOCALE_DATA[locale];
  if (!data) throw new RangeError(`Langue non prise en charge : « ${locale} ».`);
  return data;
}
