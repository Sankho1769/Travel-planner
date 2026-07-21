import { supabase } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

const TABLE = "trip_days";

export const tripDayRepository = {
  async listByTrip(tripId) {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("trip_id", tripId)
      .order("day_number", { ascending: true });
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async replaceForTrip(tripId, days) {
    // Regenerating an itinerary should fully replace the previous one
    // rather than append to it.
    const { error: deleteError } = await supabase.from(TABLE).delete().eq("trip_id", tripId);
    if (deleteError) throw ApiError.internal(deleteError.message);

    if (!days.length) return [];

    const rows = days.map((day) => ({
      trip_id: tripId,
      day_number: day.dayNumber,
      morning: day.morning,
      afternoon: day.afternoon,
      evening: day.evening,
      estimated_cost: day.estimatedCost,
      travel_time: day.travelTime,
    }));

    const { data, error } = await supabase.from(TABLE).insert(rows).select("*");
    if (error) throw ApiError.internal(error.message);
    return data.sort((a, b) => a.day_number - b.day_number);
  },
};
