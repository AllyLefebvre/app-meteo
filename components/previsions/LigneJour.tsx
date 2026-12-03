import Icon, { type IconName } from "@/components/ui/Icon";
import type { PositionBarre } from "@/lib/barre-temperatures";

export type LigneJourVariante = "normale" | "compacte" | "auto";

type LigneJourProps = {
  /** Nom complet : « Aujourd'hui », « Dimanche ». */
  jour: string;
  /** Nom abrégé : « Auj. », « Dim. ». */
  jourCourt: string;
  icon: IconName;
  /** Condition lue par les lecteurs d'écran à la place de l'icône. */
  condition: string;
  /** « 60 % » */
  pluie: string;
  /** « -2° » */
  min: string;
  /** « 6° » */
  max: string;
  /** Segment de la barre sur l'échelle de la semaine (voir positionBarre). */
  barre: PositionBarre;
  /**
   * - normale : nom complet (maquette 4:153) ;
   * - compacte : nom abrégé et colonnes plus serrées (maquette 8:761) ;
   * - auto : compacte en mobile, normale à partir de md.
   */
  variante?: LigneJourVariante;
  /** Préfixes lus par les lecteurs d'écran (« Pluie : », « Minimum : », « Maximum : »). */
  libelles: { pluie: string; minimum: string; maximum: string };
};

/** Classes selon la variante : la variante auto combine les deux. */
const COLONNES: Record<LigneJourVariante, { ligne: string; jour: string; court: string; long: string }> = {
  normale: {
    ligne: "gap-4",
    jour: "w-28",
    court: "hidden",
    long: "",
  },
  compacte: {
    ligne: "gap-2.5",
    jour: "w-11",
    court: "",
    long: "hidden",
  },
  auto: {
    ligne: "gap-2.5 md:gap-4",
    jour: "w-11 md:w-28",
    court: "md:hidden",
    long: "hidden md:inline",
  },
};

/**
 * Ligne du bloc « 7 prochains jours » : jour, icône, probabilité de pluie,
 * minimum, barre de températures, maximum. Le nom du jour a une largeur fixe
 * et ne passe jamais à la ligne.
 */
export default function LigneJour({
  jour,
  jourCourt,
  icon,
  condition,
  pluie,
  min,
  max,
  barre,
  variante = "auto",
  libelles,
}: LigneJourProps) {
  const c = COLONNES[variante];

  return (
    <div className={`flex items-center ${c.ligne}`}>
      <p className={`shrink-0 truncate text-[15px] font-medium whitespace-nowrap ${c.jour}`}>
        <span className={c.court}>{jourCourt}</span>
        <span className={c.long}>{jour}</span>
      </p>
      <Icon name={icon} size={22} label={condition} className="shrink-0" />
      <p className="w-10 shrink-0 text-right text-[13px] text-encre-douce">
        <span className="sr-only">{libelles.pluie}</span>
        {pluie}
      </p>
      <p className="w-9 shrink-0 text-right text-[15px] text-encre-douce">
        <span className="sr-only">{libelles.minimum}</span>
        {min}
      </p>
      {/* Barre décorative : les valeurs sont déjà lues avec le minimum et le maximum. */}
      <div aria-hidden className="relative h-1.5 min-w-10 flex-1 rounded-full bg-encre/10">
        <div
          className="absolute inset-y-0 rounded-full bg-linear-to-r from-barre-froid via-barre-milieu to-barre-chaud"
          style={{ left: `${barre.debut}%`, width: `${barre.largeur}%` }}
        />
      </div>
      <p className="w-9 shrink-0 text-[15px] font-semibold">
        <span className="sr-only">{libelles.maximum}</span>
        {max}
      </p>
    </div>
  );
}
