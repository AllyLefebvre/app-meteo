import Image from "next/image";

type LogoTaille = "desktop" | "mobile";

type LogoProps = {
  /** desktop : image 56 px et nom en 24 px · mobile : image 46 px et nom en 20 px. */
  taille?: LogoTaille;
  /** Affiche le nom « Whimcast » à côté du repère. */
  avecNom?: boolean;
  className?: string;
};

/**
 * Le dessin du logo-clair laisse de la marge autour du repère et du nuage :
 * l'image est donc plus grande que la place qu'elle occupe (`-my-1` retire
 * 4 px en haut et en bas), pour que les en-têtes gardent leur hauteur.
 * `nom` place le mot sous le bout du nuage : il recule sur la marge droite de
 * l'image (le nuage dépasse le repère) et descend un peu, en gardant environ
 * 8 px avec le repère.
 */
const TAILLES: Record<LogoTaille, { repere: number; texte: string; nom: string }> = {
  desktop: { repere: 56, texte: "text-2xl", nom: "-ml-2.5 translate-y-[5px]" },
  mobile: { repere: 46, texte: "text-xl", nom: "-ml-[7px] translate-y-1" },
};

/**
 * Logo Whimcast : repère (ville sous un ciel en dégradé, avec le nuage) suivi du
 * nom. Déclinaisons logo-clair et logo-sombre selon le thème, sans modification.
 * Les autres déclinaisons (tuile, icônes d’appli, favicons)
 * sont dans public/brand.
 */
export default function Logo({
  taille = "desktop",
  avecNom = true,
  className = "",
}: LogoProps) {
  const { repere, texte, nom } = TAILLES[taille];

  return (
    <span className={`inline-flex items-center ${className}`.trim()}>
      {/*
        Une déclinaison par thème (WMC-56) : la claire est masquée en mode
        sombre, la sombre en mode clair. Un élément masqué (display: none)
        n'est pas lu par les lecteurs d'écran : un seul texte de remplacement.
      */}
      <Image
        src="/brand/whimcast-logo-clair.svg"
        alt={avecNom ? "" : "Whimcast"}
        width={repere}
        height={repere}
        className="-my-1 dark:hidden"
        preload
      />
      <Image
        src="/brand/whimcast-logo-sombre.svg"
        alt={avecNom ? "" : "Whimcast"}
        width={repere}
        height={repere}
        className="-my-1 hidden dark:block"
      />
      {avecNom && (
        <span className={`${texte} ${nom} font-bold text-encre`}>Whimcast</span>
      )}
    </span>
  );
}
