/*
 * Barre de températures du bloc « 7 prochains jours ».
 *
 * Chaque jour est placé sur l'échelle de toute la semaine : le minimum le plus
 * froid est à gauche (0 %), le maximum le plus chaud à droite (100 %). On
 * voit ainsi d'un coup d'œil quels jours sont plus froids ou plus chauds.
 */

export type EchelleSemaine = {
  /** Plus petit minimum de la semaine, en °C. */
  min: number;
  /** Plus grand maximum de la semaine, en °C. */
  max: number;
};

export type PositionBarre = {
  /** Début du segment, en % de la largeur du rail (0 à 100). */
  debut: number;
  /** Largeur du segment, en % de la largeur du rail (0 à 100). */
  largeur: number;
};

/**
 * Largeur minimale du segment, en %. Un jour où le minimum égale le maximum
 * garde ainsi une petite barre visible, centrée sur sa température.
 */
export const LARGEUR_MINIMALE = 6;

/** Échelle de la semaine, calculée une seule fois pour les 7 jours. */
export function echelleSemaine(jours: readonly { min: number; max: number }[]): EchelleSemaine {
  return {
    min: Math.min(...jours.map((jour) => jour.min)),
    max: Math.max(...jours.map((jour) => jour.max)),
  };
}

/**
 * Position du segment d'un jour sur l'échelle de la semaine.
 * Semaine à température constante (étendue nulle) : segment sur toute la
 * largeur, sans division par zéro.
 */
export function positionBarre(
  jour: { min: number; max: number },
  echelle: EchelleSemaine,
): PositionBarre {
  const etendue = echelle.max - echelle.min;
  if (!(etendue > 0)) return { debut: 0, largeur: 100 };

  const enPourcent = (celsius: number) =>
    Math.min(100, Math.max(0, ((celsius - echelle.min) / etendue) * 100));
  const debut = enPourcent(Math.min(jour.min, jour.max));
  const fin = enPourcent(Math.max(jour.min, jour.max));

  if (fin - debut >= LARGEUR_MINIMALE) return { debut, largeur: fin - debut };

  // Segment trop court : élargi autour de son milieu, sans sortir du rail.
  const milieu = (debut + fin) / 2;
  const debutElargi = Math.min(100 - LARGEUR_MINIMALE, Math.max(0, milieu - LARGEUR_MINIMALE / 2));
  return { debut: debutElargi, largeur: LARGEUR_MINIMALE };
}
