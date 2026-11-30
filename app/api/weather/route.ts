import type { NextRequest } from "next/server";

import {
  WEATHER_API_ERROR_STATUS,
  parseCoordinates,
  type WeatherApiErrorBody,
  type WeatherApiErrorCode,
} from "@/lib/weather/api";
import { getWeather, isWeatherError, type WeatherData } from "@/lib/weather";
import { fraicheurRestanteSecondes } from "@/lib/weather/fraicheur";

/** Durée maximale de cache navigateur et CDN, en secondes. */
const MAX_AGE_PLAFOND = 300;

/**
 * Cache navigateur et CDN : au plus 5 minutes, et jamais au-delà de l'âge
 * maximal d'une prévision (AGE_MAX_MINUTES, WMC-59). Pas de
 * stale-while-revalidate : il permettrait de servir une prévision plus vieille.
 * Côté serveur, le client Open-Meteo est déjà mis en cache par Next.js.
 */
function cacheControl(data: WeatherData): string {
  const maxAge = fraicheurRestanteSecondes(data, MAX_AGE_PLAFOND);
  return maxAge > 0 ? `public, max-age=${maxAge}` : "no-store";
}

function errorResponse(code: WeatherApiErrorCode, message: string): Response {
  const body: WeatherApiErrorBody = { error: { code, message } };
  return Response.json(body, {
    status: WEATHER_API_ERROR_STATUS[code],
    headers: { "Cache-Control": "no-store" },
  });
}

/** GET /api/weather?lat=45.5017&lon=-73.5673 */
export async function GET(request: NextRequest): Promise<Response> {
  const coordinates = parseCoordinates(request.nextUrl.searchParams);
  if (!coordinates.ok) {
    return errorResponse(coordinates.code, coordinates.message);
  }

  try {
    const data = await getWeather(coordinates);
    return Response.json(data, { headers: { "Cache-Control": cacheControl(data) } });
  } catch (error) {
    if (isWeatherError(error)) {
      console.error(`[api/weather] ${error.code}`, error.message, error.cause ?? "");
      // Message générique pour les erreurs du fournisseur : le détail reste
      // dans les journaux du serveur.
      const message =
        error.code === "INVALID_COORDINATES"
          ? error.message
          : "Les données météo sont indisponibles pour le moment. Réessayez dans quelques instants.";
      return errorResponse(error.code, message);
    }
    console.error("[api/weather] erreur inattendue", error);
    return errorResponse("INTERNAL", "Une erreur inattendue est survenue.");
  }
}
