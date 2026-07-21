import { chatService } from "../services/chat.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";

export const chatController = {
  getHistory: asyncHandler(async (req, res) => {
    const messages = await chatService.getHistory(req.user.id, req.query.tripId);
    return sendSuccess(res, { data: { messages } });
  }),

  sendMessage: asyncHandler(async (req, res) => {
    const { userMessage, assistantMessage } = await chatService.sendMessage(req.user.id, req.body);
    return sendSuccess(res, { statusCode: 201, data: { userMessage, assistantMessage } });
  }),
};
