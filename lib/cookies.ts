/** Un an, en secondes. */
const UN_AN = 60 * 60 * 24 * 365;

/**
 * Écrit un cookie fonctionnel depuis le navigateur (préférences de
 * l'utilisateur, sans suivi) : valable un an sur tout le site, SameSite=Lax,
 * Secure en HTTPS.
 */
export function ecrireCookie(nom: string, valeur: string): void {
  const securise = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${nom}=${encodeURIComponent(valeur)}; Path=/; Max-Age=${UN_AN}; SameSite=Lax${securise}`;
}

/** Efface un cookie posé par `ecrireCookie`. */
export function effacerCookie(nom: string): void {
  document.cookie = `${nom}=; Path=/; Max-Age=0; SameSite=Lax`;
}
