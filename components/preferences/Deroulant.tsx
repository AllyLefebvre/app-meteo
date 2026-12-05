"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

type DeroulantProps = {
  /** Contenu du bouton (icône, texte). */
  bouton: ReactNode;
  /** Libellé accessible du bouton. */
  label: string;
  /** Classes du bouton. */
  classeBouton: string;
  /** Classes du panneau (position, largeur). */
  classePanneau?: string;
  /** Contenu du panneau ; `fermer` le referme (ex. après un choix). */
  children: (fermer: () => void) => ReactNode;
};

/**
 * Bouton qui ouvre un panneau sous lui (motif « disclosure » : aria-expanded
 * et aria-controls). Le panneau se ferme avec Échap (le focus revient au
 * bouton), par un clic à l'extérieur ou quand le focus en sort.
 */
export default function Deroulant({
  bouton,
  label,
  classeBouton,
  classePanneau = "",
  children,
}: DeroulantProps) {
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  const racine = useRef<HTMLDivElement>(null);
  const declencheur = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    function clic(event: PointerEvent) {
      if (!racine.current?.contains(event.target as Node)) setOuvert(false);
    }
    function touche(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOuvert(false);
        declencheur.current?.focus();
      }
    }
    document.addEventListener("pointerdown", clic);
    document.addEventListener("keydown", touche);
    return () => {
      document.removeEventListener("pointerdown", clic);
      document.removeEventListener("keydown", touche);
    };
  }, [ouvert]);

  return (
    <div
      ref={racine}
      className="relative"
      onBlur={(event) => {
        // Le focus quitte le bouton et le panneau (Tab) : on referme.
        if (!racine.current?.contains(event.relatedTarget as Node | null)) setOuvert(false);
      }}
    >
      <button
        ref={declencheur}
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={ouvert}
        aria-controls={id}
        onClick={() => setOuvert((o) => !o)}
        className={classeBouton}
      >
        {bouton}
      </button>
      <div
        id={id}
        hidden={!ouvert}
        className={`absolute top-full right-0 z-20 mt-2 rounded-carte border border-verre-bordure bg-white/90 p-2 text-encre shadow-verre backdrop-blur-verre ${classePanneau}`}
      >
        {children(() => setOuvert(false))}
      </div>
    </div>
  );
}
