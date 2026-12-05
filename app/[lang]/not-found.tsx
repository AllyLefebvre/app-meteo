import type { Metadata } from "next";
import LienLocal from "@/components/i18n/LienLocal";
import MobileHeader from "@/components/layout/MobileHeader";
import PageBackground from "@/components/layout/PageBackground";
import { getDictionary } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getDictionary();
  // Pas de hreflang ni de canonique : Next ajoute déjà « noindex » aux pages 404.
  return { title: meta.introuvable };
}

/**
 * Page 404, dans la langue de l'URL (« /en-us/inconnue » : en anglais).
 * Version provisoire, en attendant la maquette des états (WMC-36).
 */
export default async function NotFound() {
  const { introuvable } = await getDictionary();
  return (
    <PageBackground variant="accueil">
      <MobileHeader variant="accueil" />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-16 text-center text-encre md:py-[130px]">
        <h1 className="text-titre md:text-titre-large">{introuvable.titre}</h1>
        <p className="text-encre-douce">{introuvable.texte}</p>
        <LienLocal
          href="/"
          className="mt-2 flex h-11 items-center rounded-full bg-encre px-6 font-medium text-sur-encre transition-colors hover:bg-encre/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre"
        >
          {introuvable.retour}
        </LienLocal>
      </main>
    </PageBackground>
  );
}
