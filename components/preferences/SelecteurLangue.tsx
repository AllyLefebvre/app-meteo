"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Icon from "@/components/ui/Icon";
import { ecrireCookie, effacerCookie } from "@/lib/cookies";
import { LOCALES, type Locale } from "@/lib/i18n/config";
import { LOCALE_COOKIE, localizePath, splitLocalePath } from "@/lib/i18n/routing";
import { useLocale } from "@/lib/i18n/useLocale";
import { UNITS_COOKIE } from "@/lib/units/preference";

/** Nom de chaque langue, écrit dans cette langue (non traduit). */
export const NOMS_LANGUES: Record<Locale, string> = {
  "fr-CA": "Français (Canada)",
  "en-CA": "English (Canada)",
  "en-US": "English (US)",
};

/**
 * Liste des langues : chaque lien mène à la même page dans l'autre langue,
 * avec les mêmes paramètres (la ville consultée). Le choix est retenu dans
 * le cookie de langue, utilisé par proxy.ts pour les URL sans langue.
 * Changer de langue efface le choix d'unités : la page prend les unités de
 * la nouvelle langue.
 *
 * Des liens plutôt qu'un <select> : avec un <select>, les flèches du clavier
 * changeraient de page à chaque option.
 */
export default function SelecteurLangue({ onChoix }: { onChoix?: () => void }) {
  const locale = useLocale();
  const router = useRouter();
  const fullPath = usePathname();
  const chemin = splitLocalePath(fullPath)?.rest ?? "/";

  return (
    <ul className="flex flex-col gap-0.5">
      {LOCALES.map((cible) => {
        const href = localizePath(cible, chemin);
        const actif = cible === locale;
        return (
          <li key={cible}>
            <Link
              href={href}
              lang={cible}
              hrefLang={cible}
              aria-current={actif ? "true" : undefined}
              onClick={(event) => {
                ecrireCookie(LOCALE_COOKIE, cible);
                onChoix?.();
                if (actif) {
                  event.preventDefault();
                  return;
                }
                // Nouvelle langue : on oublie le choix d'unités, pour que les
                // unités de la langue s'appliquent (°F en anglais, °C en
                // français). L'autre unité reste un clic plus loin.
                effacerCookie(UNITS_COOKIE);
                // Les paramètres (ville consultée) sont repris au moment du
                // clic : lus dans l'URL plutôt qu'avec useSearchParams.
                event.preventDefault();
                router.push(`${href}${window.location.search}`);
              }}
              className={[
                "flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-encre",
                actif ? "bg-verre-fort" : "hover:bg-verre",
              ].join(" ")}
            >
              {NOMS_LANGUES[cible]}
              {actif && <Icon name="coche" size={18} />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
