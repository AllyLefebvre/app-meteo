import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /*
   * Métadonnées (titre, description) toujours dans le <head>, pour tous les
   * navigateurs. Par défaut, Next envoie la page sans attendre
   * generateMetadata et ajoute les balises plus tard dans le <body> : la page
   * Prévisions perdait alors sa description dans le <head>, et Lighthouse
   * signalait « Document does not have a meta description ».
   *
   * Coût négligeable : generateMetadata de /previsions ne lit que l'URL, sans
   * appel réseau. Le streaming du Résumé IA et des Conseils (Suspense) n'est
   * pas touché.
   */
  htmlLimitedBots: /.*/,

  experimental: {
    /*
     * Active le module `next/root-params`, qui lit le segment `[lang]` de
     * l'URL depuis n'importe quel composant serveur (lib/i18n/server.ts).
     * Sans cette option, Next refuse l'import et aucune page ne compile.
     * API expérimentale : à revoir lors des mises à jour de Next (la doc de
     * Next 16 annonce une API définitive dans une prochaine version mineure).
     */
    rootParams: true,
  },
};

export default nextConfig;
