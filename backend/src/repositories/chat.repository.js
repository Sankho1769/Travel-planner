import { supabase } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

const TABLE = "chat_messages";

export const chatRepository = {
  async listForConversation(userId, tripId, limit = 50) {
    let query = supabase
      .from(TABLE)
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true })
      .limit(limit);

    query = tripId ? query.eq("trip_id", tripId) : query.is("trip_id", null);

    const { data, error } = await query;
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async insert(userId, tripId, role, content) {
    const { data, error } = await supabase
      .from(TABLE)
      .insert({ user_id: userId, trip_id: tripId ?? null, role, content })
      .select("*")
      .single();
    if (error) throw ApiError.internal(error.message);
    return data;
  },
};
