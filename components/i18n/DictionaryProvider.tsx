"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Dictionary } from "@/lib/i18n/dictionary";

const DictionaryContext = createContext<Dictionary | null>(null);

/**
 * Transmet le dictionnaire de la page aux composants client. Posé une fois
 * par la mise en page racine, qui le charge côté serveur.
 */
export function DictionaryProvider({
  dictionary,
  children,
}: {
  dictionary: Dictionary;
  children: ReactNode;
}) {
  return <DictionaryContext value={dictionary}>{children}</DictionaryContext>;
}

/** Dictionnaire de la page, pour un composant client. */
export function useDictionary(): Dictionary {
  const dictionary = useContext(DictionaryContext);
  if (!dictionary) throw new Error("useDictionary doit être appelé sous <DictionaryProvider>.");
  return dictionary;
}
