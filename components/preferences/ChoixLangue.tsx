"use client";

import { useDictionary } from "@/components/i18n/DictionaryProvider";
import Deroulant from "@/components/preferences/Deroulant";
import SelecteurLangue, { NOMS_LANGUES } from "@/components/preferences/SelecteurLangue";
import { BASE, VARIANTS } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { localeToSegment } from "@/lib/i18n/config";
import { interpoler } from "@/lib/i18n/dictionary";
import { useLocale } from "@/lib/i18n/useLocale";

/*
 * Choix de la langue dans les en-têtes (WMC-51) : un bouton qui ouvre la
 * liste des langues. Le sélecteur d'unités est dans la carte Météo actuelle.
 */

/**
 * En-tête desktop : bouton « 🌐 FR-CA », à gauche du menu. Sur tablette (moins
 * de 1024 px), le globe seul : la place manque à côté du menu et du bouton de
 * thème. Le nom accessible reste complet.
 */
export function ChoixLangueDesktop() {
  const locale = useLocale();
  const { preferences } = useDictionary();

  return (
    <Deroulant
      label={interpoler(preferences.boutonLangue, { langue: NOMS_LANGUES[locale] })}
      classeBouton={[
        "flex h-[52px] min-w-[52px] items-center justify-center gap-2 rounded-full border border-verre-bordure bg-verre px-4 whitespace-nowrap",
        "text-[15px] font-semibold text-encre shadow-verre backdrop-blur-verre transition-colors hover:bg-verre-fort",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre",
      ].join(" ")}
      classePanneau="w-56"
      bouton={
        <>
          <Icon name="globe" size={18} />
          <span className="hidden lg:inline">{localeToSegment(locale).toUpperCase()}</span>
        </>
      }
    >
      {(fermer) => <SelecteurLangue onChoix={fermer} />}
    </Deroulant>
  );
}

/** En-tête mobile : bouton rond en verre avec un globe. */
export function ChoixLangueMobile() {
  const locale = useLocale();
  const { preferences } = useDictionary();
  const { classes, iconSize } = VARIANTS.icone;

  return (
    <Deroulant
      label={interpoler(preferences.boutonLangue, { langue: NOMS_LANGUES[locale] })}
      classeBouton={`${BASE} ${classes}`}
      classePanneau="w-56"
      bouton={<Icon name="globe" size={iconSize} />}
    >
      {(fermer) => <SelecteurLangue onChoix={fermer} />}
    </Deroulant>
  );
}
