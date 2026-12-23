import type { Metadata } from "next";
import MobileHeader from "@/components/layout/MobileHeader";
import PageBackground from "@/components/layout/PageBackground";
import Badge from "@/components/ui/Badge";
import SearchInput from "@/components/ui/SearchInput";
import MesVilles from "@/components/accueil/MesVilles";
import VillesPopulaires from "@/components/accueil/VillesPopulaires";
import { alternatesPour } from "@/lib/i18n/seo";
import { getDictionary, getLocale } from "@/lib/i18n/server";

/** Titre et description : ceux de la mise en page ; versions dans chaque langue. */
export async function generateMetadata(): Promise<Metadata> {
  return { alternates: alternatesPour(await getLocale(), "/") };
}

/*
 * Hero de l'accueil (maquette : desktop 6:48, mobile 8:359).
 * Mobile : aligné en haut sous l'en-tête, 20 px des bords, 16 px entre les éléments.
 * Desktop : centré verticalement sur l'écran, 24 px entre les éléments.
 * L'en-tête desktop est posé par-dessus la page (40 px du haut, 50 px de
 * haut) : 130 px sont réservés en haut, et autant en bas pour garder le hero
 * centré sur l'écran. Sur un écran peu haut, il ne remonte donc plus sous
 * l'en-tête : la page défile.
 */
export default async function Home() {
  const { accueil } = await getDictionary();
  return (
    <PageBackground variant="accueil">
      <MobileHeader variant="accueil" />
      <section className="flex flex-1 flex-col items-center gap-4 px-5 pt-6 pb-8 font-sans md:justify-center md:gap-6 md:px-4 md:py-[130px]">
        <Badge icon="etincelles">{accueil.badge}</Badge>
        <h1 className="text-titre md:text-titre-large text-encre text-center">
          {accueil.titre}
        </h1>
        <p className="text-sous-titre md:text-sous-titre-large text-encre text-center">
          {accueil.sousTitre}
        </p>
        <div className="w-full pt-2 md:pt-4">
          <SearchInput />
        </div>
        {/*
          Villes favorites (masquées sans favori), puis villes populaires
          (maquette : section 6:71, 32 px sous la recherche).
        */}
        <div className="flex w-full flex-col gap-6 pt-4 md:gap-8 md:pt-8">
          <MesVilles />
          <VillesPopulaires />
        </div>
      </section>
    </PageBackground>
  );
}
