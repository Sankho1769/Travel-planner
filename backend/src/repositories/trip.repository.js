import { supabase } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

const TABLE = "trips";

function mapToRow({ destination, startDate, endDate, budget, travelers, interests, transportPreference, status }) {
  const row = {};
  if (destination !== undefined) row.destination = destination;
  if (startDate !== undefined) row.start_date = startDate;
  if (endDate !== undefined) row.end_date = endDate;
  if (budget !== undefined) row.budget = budget;
  if (travelers !== undefined) row.travelers = travelers;
  if (interests !== undefined) row.interests = interests;
  if (transportPreference !== undefined) row.transport_preference = transportPreference;
  if (status !== undefined) row.status = status;
  return row;
}

export const tripRepository = {
  async create(userId, payload) {
    const { data, error } = await supabase
      .from(TABLE)
      .insert({ user_id: userId, ...mapToRow(payload) })
      .select("*")
      .single();
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async findById(id) {
    const { data, error } = await supabase.from(TABLE).select("*").eq("id", id).maybeSingle();
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async findByShareToken(token) {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("share_token", token)
      .maybeSingle();
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async listByUser(userId, { upcomingOnly = false, limit = 20 } = {}) {
    let query = supabase
      .from(TABLE)
      .select("*")
      .eq("user_id", userId)
      .order("start_date", { ascending: upcomingOnly })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (upcomingOnly) {
      query = query.gte("start_date", new Date().toISOString().slice(0, 10));
    }

    const { data, error } = await query;
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async update(id, payload) {
    const { data, error } = await supabase
      .from(TABLE)
      .update(mapToRow(payload))
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async setShareToken(id, token) {
    const { data, error } = await supabase
      .from(TABLE)
      .update({ share_token: token })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async delete(id) {
    const { error } = await supabase.from(TABLE).delete().eq("id", id);
    if (error) throw ApiError.internal(error.message);
  },

  async saveAiResults(id, { budgetBreakdown, packingList }) {
    const { data, error } = await supabase
      .from(TABLE)
      .update({
        budget_breakdown: budgetBreakdown,
        packing_list: packingList,
        ai_generated_at: new Date().toISOString(),
        status: "planned",
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw ApiError.internal(error.message);
    return data;
  },
};
