import LienLocal from "@/components/i18n/LienLocal";
import Navbar from "@/components/layout/Navbar";
import { ChoixLangueDesktop } from "@/components/preferences/ChoixLangue";
import Logo from "@/components/ui/Logo";
import SelecteurTheme from "@/components/ui/SelecteurTheme";
import { getDictionary } from "@/lib/i18n/server";

/**
 * En-tête desktop (maquette 1440 px : contenu de 1200 px, 40 px du haut).
 * Posé par-dessus le fond de page ; masqué sous le point de rupture md,
 * où chaque page affiche son en-tête mobile (MobileHeader).
 */
export default async function Header() {
  const { entete } = await getDictionary();
  return (
    <header className="absolute inset-x-0 top-0 z-10 hidden md:block">
      <div className="mx-auto flex w-full max-w-[1248px] items-center justify-between px-6 pt-10">
        <LienLocal
          href="/"
          aria-label={entete.logo}
          className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-encre"
        >
          <Logo />
        </LienLocal>
        <div className="flex items-center gap-2 lg:gap-3">
          <ChoixLangueDesktop />
          <Navbar />
          <SelecteurTheme />
        </div>
      </div>
    </header>
  );
}
