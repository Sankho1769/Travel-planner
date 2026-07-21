import { supabase } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

const TABLE = "weather_cache";

export const weatherCacheRepository = {
  async findFresh(cacheKey) {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("cache_key", cacheKey)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async upsert(cacheKey, payload, expiresAt) {
    const { error } = await supabase
      .from(TABLE)
      .upsert({ cache_key: cacheKey, payload, expires_at: expiresAt, fetched_at: new Date().toISOString() });
    if (error) throw ApiError.internal(error.message);
  },
};
