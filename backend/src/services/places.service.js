import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { placesCacheRepository } from "../repositories/cache.repository.js";
import { logger } from "../config/logger.js";

const GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json";
const NEARBY_URL = "https://maps.googleapis.com/maps/api/place/nearbysearch/json";
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // places barely change hour to hour
const DEFAULT_RADIUS_M = 3000;

// Category keys used throughout the app -> Google Places "type" param.
// Interactive Map uses the full set; Nearby Places uses a subset.
export const CATEGORY_TYPE_MAP = {
  hotels: "lodging",
  restaurants: "restaurant",
  tourist_attractions: "tourist_attraction",
  hospitals: "hospital",
  atms: "atm",
  police: "police",
  cafes: "cafe",
  metro: "subway_station",
  gas_stations: "gas_station",
};

function requireApiKey() {
  if (!env.googleMapsApiKey) {
    throw ApiError.internal(
      "Places features are not configured. Set GOOGLE_MAPS_API_KEY in the backend .env file."
    );
  }
}

async function geocode(destination) {
  const url = `${GEOCODE_URL}?address=${encodeURIComponent(destination)}&key=${env.googleMapsApiKey}`;
  const res = await fetch(url);
  if (!res.ok) throw ApiError.internal(`Geocoding request failed (${res.status})`);
  const data = await res.json();
  const result = data.results?.[0];
  if (!result) throw ApiError.badRequest(`Couldn't find a location matching "${destination}"`);
  return {
    lat: result.geometry.location.lat,
    lng: result.geometry.location.lng,
    formattedAddress: result.formatted_address,
  };
}

async function nearbySearch(lat, lng, type, radius) {
  const url = `${NEARBY_URL}?location=${lat},${lng}&radius=${radius}&type=${type}&key=${env.googleMapsApiKey}`;
  const res = await fetch(url);
  if (!res.ok) throw ApiError.internal(`Places search failed (${res.status})`);
  const data = await res.json();
  if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    throw ApiError.internal(`Places search failed: ${data.status}${data.error_message ? ` — ${data.error_message}` : ""}`);
  }

  return (data.results || []).slice(0, 15).map((place) => ({
    placeId: place.place_id,
    name: place.name,
    address: place.vicinity || null,
    rating: place.rating ?? null,
    userRatingsTotal: place.user_ratings_total ?? null,
    priceLevel: place.price_level ?? null,
    openNow: place.opening_hours?.open_now ?? null,
    location: { lat: place.geometry.location.lat, lng: place.geometry.location.lng },
  }));
}

export const placesService = {
  async getNearbyByDestination(destination, categoryKeys, radius = DEFAULT_RADIUS_M) {
    requireApiKey();

    const invalid = categoryKeys.filter((k) => !CATEGORY_TYPE_MAP[k]);
    if (invalid.length) throw ApiError.badRequest(`Unknown categories: ${invalid.join(", ")}`);

    const center = await geocode(destination);

    const categories = {};
    await Promise.all(
      categoryKeys.map(async (key) => {
        const cacheKey = `${destination.trim().toLowerCase()}::${key}::${radius}`;
        const cached = await placesCacheRepository.findFresh(cacheKey);
        if (cached) {
          categories[key] = cached.payload;
          return;
        }

        const results = await nearbySearch(center.lat, center.lng, CATEGORY_TYPE_MAP[key], radius);
        categories[key] = results;
        placesCacheRepository
          .upsert(cacheKey, results, new Date(Date.now() + CACHE_TTL_MS).toISOString())
          .catch((err) => logger.error("Failed to cache places response", err));
      })
    );

    return { center, categories };
  },
};
