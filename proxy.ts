import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, localizePath, pickLocale, splitLocalePath } from "@/lib/i18n/routing";
import {
  DERNIERE_VILLE_COOKIE,
  PREVISIONS_PATH,
  VILLE_PAR_DEFAUT,
  lienPrevisions,
  lireCookieVille,
  lirePrevisionsParams,
} from "@/lib/previsions";

/**
 * 1. URL sans langue (« / », « /previsions?lat=… ») : redirection vers la
 *    même page dans une langue. Langue choisie par l'utilisateur (cookie),
 *    sinon celle du navigateur (Accept-Language), sinon fr-CA. Les
 *    paramètres de l'URL sont gardés.
 * 2. /{langue}/previsions sans ville valide (lien « Prévisions » du menu) :
 *    redirection vers la dernière ville consultée, sinon Montréal. Avec une
 *    ville valide, la page s'affiche normalement ; c'est elle qui retient la
 *    ville (RetenirVille).
 *
 * Un segment de langue inconnu (« /de-de ») est traité comme une URL sans
 * langue (« /fr-ca/de-de »), qui donne une page 404.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const found = splitLocalePath(pathname);

  if (!found) {
    const locale = pickLocale({
      cookie: request.cookies.get(LOCALE_COOKIE)?.value,
      acceptLanguage: request.headers.get("accept-language"),
    });
    const url = request.nextUrl.clone();
    url.pathname = localizePath(locale, pathname);
    return NextResponse.redirect(url);
  }

  if (
    found.rest === PREVISIONS_PATH &&
    !lirePrevisionsParams(Object.fromEntries(searchParams))
  ) {
    const derniere = lireCookieVille(request.cookies.get(DERNIERE_VILLE_COOKIE)?.value);
    const cible = localizePath(found.locale, lienPrevisions(derniere ?? VILLE_PAR_DEFAUT));
    return NextResponse.redirect(new URL(cible, request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Toutes les pages, sauf la route API, les fichiers internes de Next
  // (_next) et les fichiers statiques (tout chemin avec un point :
  // favicon.ico, icon.svg, images de public/).
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
