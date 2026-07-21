import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { parseIsoDurationToMinutes } from "../utils/duration.js";
import { flightsCacheRepository } from "../repositories/cache.repository.js";
import { amadeusAuth } from "./amadeus/amadeusAuth.js";
import { logger } from "../config/logger.js";

const BASE_URL = "https://test.api.amadeus.com";
const SEARCH_CACHE_TTL_MS = 15 * 60 * 1000; // prices move fast — short TTL

function buildCacheKey(params) {
  return Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
}

function parseItinerary(itinerary) {
  const segments = itinerary.segments.map((seg) => ({
    carrierCode: seg.carrierCode,
    flightNumber: seg.number,
    departureAirport: seg.departure.iataCode,
    departureTime: seg.departure.at,
    arrivalAirport: seg.arrival.iataCode,
    arrivalTime: seg.arrival.at,
  }));
  return {
    durationMinutes: parseIsoDurationToMinutes(itinerary.duration),
    stops: segments.length - 1,
    segments,
  };
}

function parseOffer(offer) {
  const itineraries = offer.itineraries.map(parseItinerary);
  const durationMinutes = itineraries.reduce((sum, it) => sum + it.durationMinutes, 0);
  const stops = itineraries.reduce((sum, it) => sum + it.stops, 0);

  return {
    id: offer.id,
    price: Number(offer.price.total),
    currency: offer.price.currency,
    durationMinutes,
    stops,
    itineraries,
  };
}

function categorize(offers) {
  if (!offers.length) return { cheapest: null, fastest: null, bestValue: null };

  const cheapest = [...offers].sort((a, b) => a.price - b.price)[0];
  const fastest = [...offers].sort((a, b) => a.durationMinutes - b.durationMinutes)[0];

  const maxPrice = Math.max(...offers.map((o) => o.price));
  const maxDuration = Math.max(...offers.map((o) => o.durationMinutes));
  const scored = offers.map((o) => ({
    offer: o,
    // Weighted toward price slightly more than duration — a reasonable
    // default "best value" heuristic without user-tunable weights.
    score:
      0.6 * (maxPrice ? o.price / maxPrice : 0) + 0.4 * (maxDuration ? o.durationMinutes / maxDuration : 0),
  }));
  const bestValue = scored.sort((a, b) => a.score - b.score)[0].offer;

  return { cheapest, fastest, bestValue };
}

export const flightService = {
  async search({ origin, destination, departureDate, returnDate, adults = 1 }) {
    if (!env.amadeusApiKey || !env.amadeusApiSecret) {
      throw ApiError.internal(
        "Flight search is not configured. Set AMADEUS_API_KEY and AMADEUS_API_SECRET in the backend .env file."
      );
    }

    const cacheKey = buildCacheKey({ origin, destination, departureDate, returnDate: returnDate || "", adults });
    const cached = await flightsCacheRepository.findFresh(cacheKey);
    if (cached) return cached.payload;

    const token = await amadeusAuth.getAccessToken();
    const query = new URLSearchParams({
      originLocationCode: origin,
      destinationLocationCode: destination,
      departureDate,
      adults: String(adults),
      currencyCode: "USD",
      max: "20",
    });
    if (returnDate) query.set("returnDate", returnDate);

    const res = await fetch(`${BASE_URL}/v2/shopping/flight-offers?${query}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw ApiError.badRequest(body?.errors?.[0]?.detail || `Flight search failed (${res.status})`);
    }

    const raw = await res.json();
    const offers = (raw.data || []).map(parseOffer);
    const result = { offers, ...categorize(offers) };

    flightsCacheRepository
      .upsert(cacheKey, result, new Date(Date.now() + SEARCH_CACHE_TTL_MS).toISOString())
      .catch((err) => logger.error("Failed to cache flight search", err));

    return result;
  },

  async searchAirports(keyword) {
    if (!env.amadeusApiKey || !env.amadeusApiSecret) {
      throw ApiError.internal(
        "Flight search is not configured. Set AMADEUS_API_KEY and AMADEUS_API_SECRET in the backend .env file."
      );
    }

    const token = await amadeusAuth.getAccessToken();
    const query = new URLSearchParams({
      subType: "AIRPORT,CITY",
      keyword,
      "page[limit]": "8",
    });

    const res = await fetch(`${BASE_URL}/v1/reference-data/locations?${query}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw ApiError.internal(`Airport search failed (${res.status})`);

    const raw = await res.json();
    return (raw.data || []).map((loc) => ({
      iataCode: loc.iataCode,
      name: loc.name,
      cityName: loc.address?.cityName,
      countryName: loc.address?.countryName,
    }));
  },
};
