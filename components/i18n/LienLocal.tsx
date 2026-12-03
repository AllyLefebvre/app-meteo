"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { localizePath } from "@/lib/i18n/routing";
import { useLocale } from "@/lib/i18n/useLocale";

type LienLocalProps = Omit<ComponentProps<typeof Link>, "href"> & {
  /** Chemin interne sans langue : « / », « /previsions?lat=… ». */
  href: string;
};

/**
 * Lien interne qui garde la langue de la page : `href="/"` mène à « /fr-ca »
 * sur une page française, à « /en-us » sur une page américaine. Utilisable
 * depuis un composant serveur.
 */
export default function LienLocal({ href, ...props }: LienLocalProps) {
  const locale = useLocale();
  return <Link href={localizePath(locale, href)} {...props} />;
}
