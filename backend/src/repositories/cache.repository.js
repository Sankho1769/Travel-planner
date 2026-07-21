import { supabase } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

// Shared generic cache repository — flights_cache, hotels_cache, and
// weather_cache all have the identical (cache_key, payload, expires_at)
// shape, so one factory covers all of them.
export function createCacheRepository(table) {
  return {
    async findFresh(cacheKey) {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .eq("cache_key", cacheKey)
        .gt("expires_at", new Date().toISOString())
        .maybeSingle();
      if (error) throw ApiError.internal(error.message);
      return data;
    },

    async upsert(cacheKey, payload, expiresAt) {
      const { error } = await supabase
        .from(table)
        .upsert({ cache_key: cacheKey, payload, expires_at: expiresAt, fetched_at: new Date().toISOString() });
      if (error) throw ApiError.internal(error.message);
    },
  };
}

export const flightsCacheRepository = createCacheRepository("flights_cache");
export const hotelsCacheRepository = createCacheRepository("hotels_cache");
export const placesCacheRepository = createCacheRepository("places_cache");
