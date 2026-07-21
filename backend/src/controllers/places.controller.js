import { placesService } from "../services/places.service.js";
import { tripRepository } from "../repositories/trip.repository.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import { ApiError } from "../utils/ApiError.js";

export const placesController = {
  getForTrip: asyncHandler(async (req, res) => {
    const trip = await tripRepository.findById(req.params.id);
    if (!trip) throw ApiError.notFound("Trip not found");
    if (trip.user_id !== req.user.id) throw ApiError.forbidden("You don't have access to this trip");

    const { categories, radius } = req.query;
    const result = await placesService.getNearbyByDestination(trip.destination, categories, radius);
    return sendSuccess(res, { data: result });
  }),
};
