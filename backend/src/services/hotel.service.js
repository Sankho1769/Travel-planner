import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { hotelsCacheRepository } from "../repositories/cache.repository.js";
import { amadeusAuth } from "./amadeus/amadeusAuth.js";
import { logger } from "../config/logger.js";

const BASE_URL = "https://test.api.amadeus.com";
const SEARCH_CACHE_TTL_MS = 30 * 60 * 1000;
const MAX_HOTELS_TO_PRICE = 20; // keep the second (pricing) call cheap and fast

function requireCredentials() {
  if (!env.amadeusApiKey || !env.amadeusApiSecret) {
    throw ApiError.internal(
      "Hotel search is not configured. Set AMADEUS_API_KEY and AMADEUS_API_SECRET in the backend .env file."
    );
  }
}

function buildCacheKey(params) {
  return Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
}

// Amadeus's test API offers aren't live/bookable, so there's no real
// booking deep link to surface. This gives users something useful to
// click instead of a dead end. Swapping in real Booking.com/RapidAPI
// deep links later only touches this one function.
function buildBookNowUrl(hotelName, cityName) {
  const query = encodeURIComponent(`${hotelName} ${cityName || ""}`.trim());
  return `https://www.booking.com/searchresults.html?ss=${query}`;
}

export const hotelService = {
  async search({ cityCode, checkInDate, checkOutDate, adults = 1 }) {
    requireCredentials();

    const cacheKey = buildCacheKey({ cityCode, checkInDate, checkOutDate, adults });
    const cached = await hotelsCacheRepository.findFresh(cacheKey);
    if (cached) return cached.payload;

    const token = await amadeusAuth.getAccessToken();

    // Step 1: which hotels are in this city, and how far from its center.
    const listRes = await fetch(
      `${BASE_URL}/v1/reference-data/locations/hotels/by-city?cityCode=${cityCode}&radius=20&radiusUnit=KM&hotelSource=ALL`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!listRes.ok) {
      const body = await listRes.json().catch(() => null);
      throw ApiError.badRequest(body?.errors?.[0]?.detail || `Hotel lookup failed (${listRes.status})`);
    }
    const listData = await listRes.json();
    const hotels = (listData.data || []).slice(0, MAX_HOTELS_TO_PRICE);
    if (hotels.length === 0) return { hotels: [] };

    const distanceById = new Map(hotels.map((h) => [h.hotelId, h.distance]));
    const hotelIds = hotels.map((h) => h.hotelId).join(",");

    // Step 2: live-ish pricing for those specific hotels.
    const offersQuery = new URLSearchParams({
      hotelIds,
      checkInDate,
      checkOutDate,
      adults: String(adults),
      roomQuantity: "1",
      currency: "USD",
      bestRateOnly: "true",
    });
    const offersRes = await fetch(`${BASE_URL}/v3/shopping/hotel-offers?${offersQuery}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!offersRes.ok) {
      const body = await offersRes.json().catch(() => null);
      throw ApiError.badRequest(body?.errors?.[0]?.detail || `Hotel pricing failed (${offersRes.status})`);
    }
    const offersData = await offersRes.json();

    const parsed = (offersData.data || [])
      .filter((entry) => entry.available && entry.offers?.length)
      .map((entry) => {
        const offer = entry.offers[0];
        const distance = distanceById.get(entry.hotel.hotelId);
        return {
          hotelId: entry.hotel.hotelId,
          name: entry.hotel.name,
          rating: entry.hotel.rating ? Number(entry.hotel.rating) : null,
          price: Number(offer.price.total),
          currency: offer.price.currency,
          roomType: offer.room?.typeEstimated?.category || offer.room?.type || null,
          boardType: offer.boardType || null,
          distance: distance ? { value: distance.value, unit: distance.unit } : null,
          bookNowUrl: buildBookNowUrl(entry.hotel.name, cityCode),
        };
      })
      .sort((a, b) => a.price - b.price);

    const result = { hotels: parsed };

    hotelsCacheRepository
      .upsert(cacheKey, result, new Date(Date.now() + SEARCH_CACHE_TTL_MS).toISOString())
      .catch((err) => logger.error("Failed to cache hotel search", err));

    return result;
  },
};
