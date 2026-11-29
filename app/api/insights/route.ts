import type { NextRequest } from "next/server";

import { LANGUES, UNITES, getConseils, type Langue, type Unites } from "@/lib/conseils";
import { getWeather, isWeatherError } from "@/lib/weather";
import {
  WEATHER_API_ERROR_STATUS,
  parseCoordinates,
  type WeatherApiErrorBody,
  type WeatherApiErrorCode,
} from "@/lib/weather/api";

/** Au-delà, le nom n'est pas un libellé de ville : on le coupe. */
const MAX_NOM = 100;

function errorResponse(code: WeatherApiErrorCode, message: string): Response {
  const body: WeatherApiErrorBody = { error: { code, message } };
  return Response.json(body, {
    status: WEATHER_API_ERROR_STATUS[code],
    headers: { "Cache-Control": "no-store" },
  });
}

function lireOption<T extends string>(valeur: string | null, permises: readonly T[]): T | null {
  if (valeur === null || valeur === "") return permises[0];
  return (permises as readonly string[]).includes(valeur) ? (valeur as T) : null;
}

/**
 * GET /api/insights?lat=45.5088&lon=-73.5878&nom=Montréal%2C+QC
 * Paramètres facultatifs : locale (fr-CA), units (metrique).
 *
 * Renvoie le Résumé IA et les 4 Conseils (voir lib/conseils/types.ts). Si
 * l'IA échoue, la réponse est calculée sans IA (`source: "repli"`) : le
 * statut reste 200. Seules des coordonnées invalides ou une météo
 * indisponible renvoient une erreur, au même format que /api/weather.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const params = request.nextUrl.searchParams;
  const coordonnees = parseCoordinates(params);
  if (!coordonnees.ok) return errorResponse(coordonnees.code, coordonnees.message);

  const langue = lireOption<Langue>(params.get("locale"), LANGUES);
  const unites = lireOption<Unites>(params.get("units"), UNITES);
  if (!langue || !unites) {
    return errorResponse(
      "INVALID_PARAMS",
      `Valeurs acceptées : locale ${LANGUES.join(", ")} ; units ${UNITES.join(", ")}.`,
    );
  }

  const { latitude, longitude } = coordonnees;
  const nom = params.get("nom")?.trim().slice(0, MAX_NOM) || `${latitude}, ${longitude}`;

  try {
    const meteo = await getWeather({ latitude, longitude });
    const conseils = await getConseils({
      meteo,
      coordonnees: { latitude, longitude },
      nom,
      langue,
      unites,
    });
    return Response.json(conseils, {
      headers: {
        // Réponse de l'IA : réutilisable 10 minutes. Repli : jamais gardé,
        // pour que l'IA soit retentée au prochain affichage.
        "Cache-Control": conseils.source === "ia" ? "public, max-age=600" : "no-store",
      },
    });
  } catch (error) {
    if (isWeatherError(error)) {
      console.error(`[api/insights] ${error.code}`, error.message, error.cause ?? "");
      const message =
        error.code === "INVALID_COORDINATES"
          ? error.message
          : "Les données météo sont indisponibles pour le moment. Réessayez dans quelques instants.";
      return errorResponse(error.code, message);
    }
    console.error("[api/insights] erreur inattendue", error);
    return errorResponse("INTERNAL", "Une erreur inattendue est survenue.");
  }
}
