import {
  DEFAULT_LOCALE,
  isLocale,
  localeToSegment,
  segmentToLocale,
  type Locale,
} from "./config";

/*
 * Langue dans l'URL : /fr-ca/…, /en-ca/…, /en-us/… (WMC-49).
 * Fonctions pures, utilisables dans proxy.ts, côté serveur et côté client.
 */

/**
 * Cookie de la langue choisie par l'utilisateur (valeur : « fr-CA »,
 * « en-US »…). Posé par le sélecteur de langue (WMC-51) ; prioritaire sur
 * l'en-tête Accept-Language du navigateur.
 */
export const LOCALE_COOKIE = "whimcast-langue";

/**
 * Chemin dans une langue : « / » → « /fr-ca », « /previsions?lat=… » →
 * « /fr-ca/previsions?lat=… ». `path` est un chemin interne sans langue,
 * commençant par « / ».
 */
export function localizePath(locale: Locale, path: string): string {
  const prefix = `/${localeToSegment(locale)}`;
  if (path === "/" || path === "") return prefix;
  // « /?x=1 » et « /#ancre » : pas de barre finale avant la requête.
  if (path.startsWith("/?") || path.startsWith("/#")) return `${prefix}${path.slice(1)}`;
  return `${prefix}${path}`;
}

/**
 * Langue et reste d'un chemin : « /en-us/previsions » →
 * `{ locale: "en-US", rest: "/previsions" }`. `null` si le premier segment
 * n'est pas une langue prise en charge (casse exacte).
 */
export function splitLocalePath(pathname: string): { locale: Locale; rest: string } | null {
  const [, first = "", ...others] = pathname.split("/");
  const locale = segmentToLocale(first);
  if (!locale) return null;
  return { locale, rest: `/${others.join("/")}` };
}

/** Une préférence de l'en-tête Accept-Language, avec son poids. */
type Preference = { tag: string; q: number };

function parseAcceptLanguage(header: string): Preference[] {
  return header
    .split(",")
    .map((part, index) => {
      const [tag = "", ...params] = part.trim().split(";");
      const qParam = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const q = qParam ? Number(qParam.slice(2)) : 1;
      return { tag: tag.trim().toLowerCase(), q: Number.isFinite(q) ? q : 0, index };
    })
    .filter(({ tag, q }) => tag !== "" && tag !== "*" && q > 0)
    // Poids décroissant ; à poids égal, l'ordre de l'en-tête.
    .sort((a, b) => b.q - a.q || a.index - b.index);
}

/**
 * Langue prise en charge la plus proche d'une langue du navigateur :
 * - correspondance exacte (« en-US », « fr-CA ») ;
 * - français de toute région (« fr », « fr-FR ») → fr-CA ;
 * - « en » seul → en-US ; anglais d'une autre région (« en-GB »,
 *   « en-AU ») → en-CA, plus proche (métrique, orthographe britannique).
 */
function matchTag(tag: string): Locale | null {
  const exact = segmentToLocale(tag);
  if (exact) return exact;
  const [language] = tag.split("-");
  if (language === "fr") return "fr-CA";
  if (language === "en") return tag === "en" ? "en-US" : "en-CA";
  return null;
}

/**
 * Langue à utiliser d'après l'en-tête Accept-Language
 * (« fr-CA,fr;q=0.9,en;q=0.8 »). Une langue non prise en charge donne
 * fr-CA, la langue par défaut.
 */
export function negotiateLocale(acceptLanguage: string | null | undefined): Locale {
  for (const { tag } of parseAcceptLanguage(acceptLanguage ?? "")) {
    const locale = matchTag(tag);
    if (locale) return locale;
  }
  return DEFAULT_LOCALE;
}

/**
 * Langue d'une première visite : celle choisie par l'utilisateur (cookie),
 * sinon celle du navigateur, sinon fr-CA.
 */
export function pickLocale({
  cookie,
  acceptLanguage,
}: {
  cookie: string | undefined;
  acceptLanguage: string | null;
}): Locale {
  if (isLocale(cookie)) return cookie;
  return negotiateLocale(acceptLanguage);
}
