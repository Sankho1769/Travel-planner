import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { weatherCacheRepository } from "../repositories/weatherCache.repository.js";
import { logger } from "../config/logger.js";

const GEOCODE_URL = "https://api.openweathermap.org/geo/1.0/direct";
const ONECALL_URL = "https://api.openweathermap.org/data/3.0/onecall";
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const RAIN_POP_THRESHOLD = 0.5; // 50% chance of precipitation

function requireApiKey() {
  if (!env.openWeatherApiKey) {
    throw ApiError.internal(
      "Weather features are not configured. Set OPENWEATHER_API_KEY in the backend .env file."
    );
  }
}

async function geocode(destination) {
  const url = `${GEOCODE_URL}?q=${encodeURIComponent(destination)}&limit=1&appid=${env.openWeatherApiKey}`;
  const res = await fetch(url);
  if (!res.ok) throw ApiError.internal(`Geocoding request failed (${res.status})`);
  const [place] = await res.json();
  if (!place) throw ApiError.badRequest(`Couldn't find a location matching "${destination}"`);
  return { lat: place.lat, lon: place.lon, resolvedName: `${place.name}${place.country ? `, ${place.country}` : ""}` };
}

async function fetchForecast(lat, lon) {
  const url = `${ONECALL_URL}?lat=${lat}&lon=${lon}&units=metric&exclude=minutely,hourly,alerts&appid=${env.openWeatherApiKey}`;
  const res = await fetch(url);
  if (!res.ok) throw ApiError.internal(`Weather request failed (${res.status})`);
  return res.json();
}

function formatResponse(raw, resolvedName) {
  const current = {
    temp: Math.round(raw.current.temp),
    feelsLike: Math.round(raw.current.feels_like),
    humidity: raw.current.humidity,
    condition: raw.current.weather?.[0]?.description || "",
    icon: raw.current.weather?.[0]?.icon || null,
  };

  const forecast = (raw.daily || []).slice(0, 7).map((day) => ({
    date: new Date(day.dt * 1000).toISOString().slice(0, 10),
    tempMin: Math.round(day.temp.min),
    tempMax: Math.round(day.temp.max),
    humidity: day.humidity,
    condition: day.weather?.[0]?.description || "",
    icon: day.weather?.[0]?.icon || null,
    pop: day.pop ?? 0,
  }));

  const rainDays = forecast.filter((d) => d.pop >= RAIN_POP_THRESHOLD);

  return {
    resolvedName,
    current,
    forecast,
    rainAlert:
      rainDays.length > 0
        ? {
            message: `Rain likely on ${rainDays.length} of the next ${forecast.length} days`,
            days: rainDays.map((d) => d.date),
          }
        : null,
  };
}

export const weatherService = {
  async getWeatherForDestination(destination) {
    requireApiKey();
    const cacheKey = destination.trim().toLowerCase();

    const cached = await weatherCacheRepository.findFresh(cacheKey);
    if (cached) return cached.payload;

    const { lat, lon, resolvedName } = await geocode(destination);
    const raw = await fetchForecast(lat, lon);
    const formatted = formatResponse(raw, resolvedName);

    weatherCacheRepository
      .upsert(cacheKey, formatted, new Date(Date.now() + CACHE_TTL_MS).toISOString())
      .catch((err) => logger.error("Failed to cache weather response", err));

    return formatted;
  },
};
