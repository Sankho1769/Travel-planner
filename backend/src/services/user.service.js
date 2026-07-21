import { userRepository } from "../repositories/user.repository.js";
import { ApiError } from "../utils/ApiError.js";

export const userService = {
  async getProfile(id) {
    const user = await userRepository.findById(id);
    if (!user) throw ApiError.notFound("User not found");
    return user;
  },

  async updateProfile(id, payload) {
    return userRepository.updateProfile(id, payload);
  },
};
