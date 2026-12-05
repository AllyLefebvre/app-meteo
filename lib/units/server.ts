import "server-only";

import { cookies } from "next/headers";
import type { Units } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";
import { resolveUnits, UNITS_COOKIE } from "./preference";

/**
 * Unités de la page : celles choisies par l'utilisateur (cookie), sinon
 * celles de la langue (°F en anglais, °C en français). Lire un cookie rend la
 * page dynamique : elle est générée à chaque visite.
 */
export async function getUnits(): Promise<Units> {
  const [jar, locale] = await Promise.all([cookies(), getLocale()]);
  return resolveUnits(jar.get(UNITS_COOKIE)?.value, locale);
}
