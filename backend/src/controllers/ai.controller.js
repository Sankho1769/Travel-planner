import { aiService } from "../services/ai.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";

export const aiController = {
  generateItinerary: asyncHandler(async (req, res) => {
    const { trip, days } = await aiService.generateItinerary(req.user.id, req.params.id);
    return sendSuccess(res, { message: "Itinerary generated", data: { trip, days } });
  }),

  getItinerary: asyncHandler(async (req, res) => {
    const { trip, days } = await aiService.getItinerary(req.user.id, req.params.id);
    return sendSuccess(res, { data: { trip, days } });
  }),
};
