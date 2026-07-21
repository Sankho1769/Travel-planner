import { supabase } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

const TABLE = "refresh_tokens";

export const refreshTokenRepository = {
  async store({ userId, tokenHash, expiresAt }) {
    const { error } = await supabase
      .from(TABLE)
      .insert({ user_id: userId, token_hash: tokenHash, expires_at: expiresAt });
    if (error) throw ApiError.internal(error.message);
  },

  async findActiveByHash(tokenHash) {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("token_hash", tokenHash)
      .is("revoked_at", null)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async revokeByHash(tokenHash) {
    const { error } = await supabase
      .from(TABLE)
      .update({ revoked_at: new Date().toISOString() })
      .eq("token_hash", tokenHash);
    if (error) throw ApiError.internal(error.message);
  },

  async revokeAllForUser(userId) {
    const { error } = await supabase
      .from(TABLE)
      .update({ revoked_at: new Date().toISOString() })
      .eq("user_id", userId)
      .is("revoked_at", null);
    if (error) throw ApiError.internal(error.message);
  },
};
