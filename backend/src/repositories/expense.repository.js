import { supabase } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

const TABLE = "expenses";

function mapToRow({ category, description, amount, expenseDate }) {
  const row = {};
  if (category !== undefined) row.category = category;
  if (description !== undefined) row.description = description;
  if (amount !== undefined) row.amount = amount;
  if (expenseDate !== undefined) row.expense_date = expenseDate;
  return row;
}

export const expenseRepository = {
  async create(userId, tripId, payload) {
    const { data, error } = await supabase
      .from(TABLE)
      .insert({ user_id: userId, trip_id: tripId, ...mapToRow(payload) })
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

  async listByTrip(tripId) {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("trip_id", tripId)
      .order("expense_date", { ascending: false });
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

  async delete(id) {
    const { error } = await supabase.from(TABLE).delete().eq("id", id);
    if (error) throw ApiError.internal(error.message);
  },
};
