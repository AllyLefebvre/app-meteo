import type { MetadataRoute } from "next";
import { LOCALES, type Locale } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { siteUrl, versionsLinguistiques } from "@/lib/i18n/seo";
import { getDictionary } from "@/lib/i18n/server";
import { lienPrevisions } from "@/lib/previsions";
import { nomComplet, PAYS, villesPopulaires } from "@/lib/villesPopulaires";

/*
 * Plan du site (/sitemap.xml, WMC-52) : chaque page dans chaque langue, avec
 * ses versions dans les autres langues (hreflang), comme dans les
 * métadonnées des pages.
 *
 * Pages listées : l'accueil et la page Prévisions de chaque ville populaire.
 * Pas de /previsions sans ville : c'est une redirection.
 */

/**
 * URL absolue d'un chemin, prête pour le XML. Next insère les URL telles
 * quelles dans le sitemap (`<loc>${url}</loc>`) : le « & » des paramètres
 * (« ?lat=…&lon=… ») doit être échappé, sinon le XML est invalide. Les
 * autres caractères spéciaux sont déjà encodés dans l'URL (%27, %3C…).
 */
function absolue(chemin: string): string {
  return new URL(chemin, siteUrl()).toString().replaceAll("&", "&amp;");
}

/** Une entrée : la page dans `locale`, et ses versions dans chaque langue. */
function entree(locale: Locale, chemin: string): MetadataRoute.Sitemap[number] {
  const versions = versionsLinguistiques(chemin);
  return {
    url: absolue(localizePath(locale, chemin)),
    alternates: {
      languages: Object.fromEntries(
        Object.entries(versions).map(([langue, cheminLocalise]) => [langue, absolue(cheminLocalise)]),
      ),
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    pages.push(entree(locale, "/"));

    // Le nom d'une ville américaine dépend de la langue (« New York,
    // États-Unis »), comme dans les liens de l'accueil : chaque page déclare
    // ses versions avec son propre nom, ce qui garde les liens réciproques.
    const { accueil } = await getDictionary(locale);
    for (const pays of PAYS) {
      for (const ville of villesPopulaires(pays)) {
        const chemin = lienPrevisions({
          latitude: ville.latitude,
          longitude: ville.longitude,
          nom: nomComplet(ville, accueil.etatsUnis),
        });
        pages.push(entree(locale, chemin));
      }
    }
  }

  return pages;
}
