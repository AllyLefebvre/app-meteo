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
};

export default nextConfig;
