"use client";

import { usePathname } from "next/navigation";
import { useDictionary } from "@/components/i18n/DictionaryProvider";
import LienLocal from "@/components/i18n/LienLocal";
import { splitLocalePath } from "@/lib/i18n/routing";

/*
 * Chemins sans langue : LienLocal ajoute celle de la page (« /fr-ca/… »).
 * « Prévisions » mène à /{langue}/previsions sans ville : proxy.ts redirige
 * vers la dernière ville consultée. Ce lien n'est pas préchargé, sinon le
 * navigateur pourrait garder une redirection vers une ancienne ville.
 */
const LIENS = [
  { href: "/", cle: "accueil", prefetch: undefined },
  { href: "/previsions", cle: "previsions", prefetch: false },
  { href: "/carte", cle: "carte", prefetch: undefined },
  { href: "/a-propos", cle: "aPropos", prefetch: undefined },
] as const;

function estActif(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  // Chemin sans la langue : « /fr-ca/previsions » → « /previsions ».
  const fullPath = usePathname();
  const pathname = splitLocalePath(fullPath)?.rest ?? fullPath;
  const { entete } = useDictionary();

  return (
    <nav
      aria-label={entete.navigation}
      className="rounded-full border border-verre-bordure bg-verre p-[7px] shadow-verre backdrop-blur-verre"
    >
      <ul className="flex items-center gap-1">
        {LIENS.map(({ href, cle, prefetch }) => {
          const actif = estActif(pathname, href);
          return (
            <li key={href}>
              <LienLocal
                href={href}
                prefetch={prefetch}
                aria-current={actif ? "page" : undefined}
                className={[
                  "flex h-9 items-center rounded-full px-4 text-[15px] font-medium text-encre transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre",
                  actif ? "bg-verre-fort" : "hover:bg-verre",
                ].join(" ")}
              >
                {entete[cle]}
              </LienLocal>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
