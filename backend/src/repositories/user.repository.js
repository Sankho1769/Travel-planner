import { supabase } from "../config/supabase.js";
import { ApiError } from "../utils/ApiError.js";

const TABLE = "users";
const PUBLIC_COLUMNS = "id, email, full_name, avatar_url, role, created_at";

export const userRepository = {
  async findByEmail(email) {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("email", email)
      .maybeSingle();
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async findById(id) {
    const { data, error } = await supabase
      .from(TABLE)
      .select(PUBLIC_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    if (error) throw ApiError.internal(error.message);
    return data;
  },

  async create({ fullName, email, passwordHash }) {
    const { data, error } = await supabase
      .from(TABLE)
      .insert({ full_name: fullName, email, password_hash: passwordHash })
      .select(PUBLIC_COLUMNS)
      .single();
    if (error) {
      if (error.code === "23505") throw ApiError.conflict("An account with this email already exists");
      throw ApiError.internal(error.message);
    }
    return data;
  },

  async updatePassword(id, passwordHash) {
    const { error } = await supabase
      .from(TABLE)
      .update({ password_hash: passwordHash })
      .eq("id", id);
    if (error) throw ApiError.internal(error.message);
  },

  async updateProfile(id, { fullName, avatarUrl }) {
    const patch = {};
    if (fullName !== undefined) patch.full_name = fullName;
    if (avatarUrl !== undefined) patch.avatar_url = avatarUrl;

    const { data, error } = await supabase
      .from(TABLE)
      .update(patch)
      .eq("id", id)
      .select(PUBLIC_COLUMNS)
      .single();
    if (error) throw ApiError.internal(error.message);
    return data;
  },
};
