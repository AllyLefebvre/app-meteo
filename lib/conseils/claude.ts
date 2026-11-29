import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { SEUIL_PARAPLUIE } from "./repli";
import {
  ContenuConseilsSchema,
  ContenuConseilsStrictSchema,
  LONGUEUR_MAX,
  type ContenuConseils,
} from "./types";

/*
 * Appel à l'API Claude pour le Résumé IA et les Conseils.
 *
 * La clé est lue dans ANTHROPIC_API_KEY (fichier .env.local, côté serveur
 * seulement : sans préfixe NEXT_PUBLIC_, elle n'est jamais envoyée au
 * navigateur). `server-only` fait échouer la compilation si ce module est
 * importé par un composant client.
 */

const MODELE = "claude-opus-5-5";

/** Réponse courte attendue : effort bas, délai serré pour ne pas faire attendre la page. */
const DELAI_MS = 20_000;

const INSTRUCTIONS = `Tu es l'assistant météo de Whimcast, une application de prévisions pour le Québec et le reste du monde.
À partir des données météo fournies, tu rédiges un court résumé de la journée et quatre conseils pratiques.

Règles :
- Appuie-toi uniquement sur les données fournies. N'invente aucune valeur, heure ou condition.
- Écris en français du Québec, en vouvoyant ou avec des tournures neutres, sur un ton chaleureux et concret.
- Reprends les températures, heures et vitesses dans le format des données (« -2° », « 18 h », « 18 km/h »).
- Résumé : une ou deux phrases, ${LONGUEUR_MAX.resume} caractères au plus.
- Chaque conseil : une phrase courte, ${LONGUEUR_MAX.conseil} caractères au plus, sans point final.
- tenue : quoi porter, d'après le ressenti, la pluie et le vent.
- sortie : le meilleur moment pour sortir dans les prochaines heures, de préférence de jour et sans pluie.
- parapluie : « Oui » seulement si une probabilité de pluie atteint ${SEUIL_PARAPLUIE} % dans les prochaines heures (en donnant l'heure), sinon dis qu'il n'est pas nécessaire.
- semaine : le fait marquant des prochains jours (neige, pluie, froid, redoux), avec le jour concerné.`;

let client: Anthropic | null = null;

function getClient(): Anthropic | null {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  client ??= new Anthropic({ timeout: DELAI_MS, maxRetries: 1 });
  return client;
}

/**
 * Génère le résumé et les conseils. Renvoie null en cas d'échec (clé absente,
 * erreur de l'API, refus, réponse invalide ou trop longue) : l'appelant sert
 * alors la réponse de repli. Les erreurs sont journalisées, jamais propagées.
 */
export async function genererConseils(description: string): Promise<ContenuConseils | null> {
  const anthropic = getClient();
  if (!anthropic) {
    console.warn("[conseils] ANTHROPIC_API_KEY absente : réponse de repli.");
    return null;
  }

  try {
    const reponse = await anthropic.beta.messages.parse({
      model: MODELE,
      max_tokens: 16000,
      // Si le modèle refuse la requête, l'API la relance sur un autre modèle
      // au lieu de renvoyer un refus.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "low",
        format: betaZodOutputFormat(ContenuConseilsSchema),
      },
      system: INSTRUCTIONS,
      messages: [{ role: "user", content: `Données météo :\n\n${description}` }],
    });

    if (reponse.stop_reason !== "end_turn") {
      console.warn(`[conseils] arrêt inattendu : ${reponse.stop_reason}`, reponse.stop_details ?? "");
      return null;
    }

    const valide = ContenuConseilsStrictSchema.safeParse(reponse.parsed_output);
    if (!valide.success) {
      console.warn("[conseils] réponse invalide", valide.error.issues);
      return null;
    }
    return valide.data;
  } catch (erreur) {
    if (erreur instanceof Anthropic.AuthenticationError) {
      console.error("[conseils] clé d'API refusée");
    } else if (erreur instanceof Anthropic.RateLimitError) {
      console.error("[conseils] limite de débit atteinte");
    } else if (erreur instanceof Anthropic.APIError) {
      console.error(`[conseils] erreur de l'API ${erreur.status}`, erreur.message);
    } else {
      console.error("[conseils] échec de l'appel", erreur);
    }
    return null;
  }
}
