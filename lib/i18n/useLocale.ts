"use client";

import { useParams } from "next/navigation";
import { DEFAULT_LOCALE, segmentToLocale, type Locale } from "./config";

/**
 * Langue de la page courante, lue dans l'URL (segment `[lang]`). Pour les
 * composants client ; les composants serveur reçoivent `params`.
 */
export function useLocale(): Locale {
  const { lang } = useParams<{ lang?: string }>();
  return (typeof lang === "string" && segmentToLocale(lang)) || DEFAULT_LOCALE;
}
