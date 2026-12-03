import { getDictionary } from "@/lib/i18n/server";

/*
 * Mention obligatoire d'Open-Meteo : les données sont sous licence CC BY 4.0,
 * et les conditions d'usage demandent un lien vers Open-Meteo à côté de
 * chaque endroit où elles s'affichent (README, section « Données météo »).
 * À placer sur toute page qui montre des données météo. Le lien de la
 * licence mène à sa version dans la langue de la page.
 */

const LIEN =
  "rounded-sm font-medium text-encre underline underline-offset-2 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre";

type AttributionMeteoProps = {
  className?: string;
};

export default async function AttributionMeteo({ className = "" }: AttributionMeteoProps) {
  const { attribution } = await getDictionary();
  return (
    <p className={`text-center text-xs leading-5 text-encre-douce ${className}`}>
      {attribution.donnees}{" "}
      <a href="https://open-meteo.com/" className={LIEN}>
        Open-Meteo.com
      </a>
      {" · "}
      {attribution.licence}{" "}
      <a href={attribution.licenceUrl} hrefLang={attribution.licenceLangue} className={LIEN}>
        CC BY 4.0
      </a>
    </p>
  );
}
