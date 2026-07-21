import { supabase } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

const TABLE = "password_reset_tokens";

export const passwordResetRepository = {
  async create({ userId, tokenHash, expiresAt }) {
    const { error } = await supabase
      .from(TABLE)
      .insert({ user_id: userId, token_hash: tokenHash, expires_at: expiresAt });
    if (error) throw ApiError.internal(error.message);
  },

  async findValidByHash(tokenHash) {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("token_hash", tokenHash)
      .is("used_at", null)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async markUsed(id) {
    const { error } = await supabase
      .from(TABLE)
      .update({ used_at: new Date().toISOString() })
      .eq("id", id);
    if (error) throw ApiError.internal(error.message);
  },
};
