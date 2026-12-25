/*
 * Thème du site (WMC-57) : Système (par défaut, suit l'appareil), Clair ou
 * Sombre. Le choix est enregistré dans le navigateur (localStorage), jamais
 * côté serveur : les pages restent les mêmes pour tout le monde.
 *
 * Clair et Sombre posent data-theme="light" ou "dark" sur <html>, que le CSS
 * de app/globals.css fait passer avant le réglage de l'appareil (WMC-56).
 * Système ne pose rien : le CSS suit alors l'appareil, en direct.
 */

export const THEMES = ["systeme", "clair", "sombre"] as const;
export type Theme = (typeof THEMES)[number];

/** Clé de localStorage ; absente pour Système. */
export const THEME_CLE = "whimcast-theme";

/** Valeur de data-theme pour chaque thème forcé. */
const ATTRIBUT: Record<Exclude<Theme, "systeme">, "light" | "dark"> = {
  clair: "light",
  sombre: "dark",
};

export function estTheme(valeur: unknown): valeur is Theme {
  return typeof valeur === "string" && (THEMES as readonly string[]).includes(valeur);
}

/** Pose ou retire data-theme sur <html>. */
export function appliquerTheme(theme: Theme): void {
  const racine = document.documentElement;
  if (theme === "systeme") racine.removeAttribute("data-theme");
  else racine.setAttribute("data-theme", ATTRIBUT[theme]);
}

/**
 * Script exécuté dans le <head>, avant le premier affichage : applique le
 * thème enregistré, pour éviter un flash du mauvais thème. Le try/catch
 * couvre un localStorage indisponible (navigation privée stricte).
 * Guide de Next : « Preventing flash before hydration ».
 */
export function scriptTheme(): string {
  return `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_CLE)});if(t==="clair")document.documentElement.setAttribute("data-theme","light");else if(t==="sombre")document.documentElement.setAttribute("data-theme","dark")}catch(e){}})()`;
}
