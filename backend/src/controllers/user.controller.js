import { userService } from "../services/user.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";

export const userController = {
  getMe: asyncHandler(async (req, res) => {
    return sendSuccess(res, { data: { user: req.user } });
  }),

  updateMe: asyncHandler(async (req, res) => {
    const user = await userService.updateProfile(req.user.id, req.body);
    return sendSuccess(res, { message: "Profile updated", data: { user } });
  }),
};
