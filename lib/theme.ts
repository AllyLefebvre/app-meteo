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

/**
 * Couleur de la barre du navigateur mobile (WMC-58) : le haut du fond de page,
 * fond-debut de app/globals.css, en clair et en sombre.
 */
export const COULEURS_BARRE = { clair: "#a855f7", sombre: "#0b1026" } as const;

export function estTheme(valeur: unknown): valeur is Theme {
  return typeof valeur === "string" && (THEMES as readonly string[]).includes(valeur);
}

/** id de la balise theme-color ajoutée quand le thème est forcé. */
const BARRE_ID = "whimcast-barre";

/**
 * Thème forcé : ajoute en tête du <head> une balise theme-color sans media,
 * que le navigateur préfère aux deux balises du layout (une par thème de
 * l'appareil, voir viewport). Système : la retire. On ne modifie pas les
 * balises du layout : React les gère et les recréerait.
 */
function appliquerBarre(theme: Theme): void {
  let meta = document.getElementById(BARRE_ID) as HTMLMetaElement | null;
  if (theme === "systeme") {
    meta?.remove();
    return;
  }
  if (!meta) {
    meta = document.createElement("meta");
    meta.id = BARRE_ID;
    meta.name = "theme-color";
    document.head.prepend(meta);
  }
  meta.content = theme === "sombre" ? COULEURS_BARRE.sombre : COULEURS_BARRE.clair;
}

/** Pose ou retire data-theme sur <html>, et accorde la barre du navigateur. */
export function appliquerTheme(theme: Theme): void {
  const racine = document.documentElement;
  if (theme === "systeme") racine.removeAttribute("data-theme");
  else racine.setAttribute("data-theme", ATTRIBUT[theme]);
  appliquerBarre(theme);
}

/**
 * Script exécuté dans le <head>, avant le premier affichage : applique le
 * thème enregistré, pour éviter un flash du mauvais thème. Le try/catch
 * couvre un localStorage indisponible (navigation privée stricte).
 * Guide de Next : « Preventing flash before hydration ».
 *
 * Thème forcé : il accorde aussi la barre du navigateur (voir appliquerBarre),
 * et remet la balise si une navigation côté client la retire du <head>.
 */
export function scriptTheme(): string {
  return `(function(){try{var d=document.documentElement,t=localStorage.getItem(${JSON.stringify(THEME_CLE)});if(t==="clair")d.setAttribute("data-theme","light");else if(t==="sombre")d.setAttribute("data-theme","dark");var b=function(){var a=d.getAttribute("data-theme");if(a!=="light"&&a!=="dark")return;var m=document.getElementById(${JSON.stringify(BARRE_ID)});if(!m){m=document.createElement("meta");m.id=${JSON.stringify(BARRE_ID)};m.name="theme-color";document.head.prepend(m)}var v=a==="dark"?${JSON.stringify(COULEURS_BARRE.sombre)}:${JSON.stringify(COULEURS_BARRE.clair)};if(m.content!==v)m.content=v};b();new MutationObserver(b).observe(document.head,{childList:true})}catch(e){}})()`;
}
