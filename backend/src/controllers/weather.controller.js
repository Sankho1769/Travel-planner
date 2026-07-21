import { weatherService } from "../services/weather.service.js";
import { tripRepository } from "../repositories/trip.repository.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import { ApiError } from "../utils/ApiError.js";

export const weatherController = {
  getForTrip: asyncHandler(async (req, res) => {
    const trip = await tripRepository.findById(req.params.id);
    if (!trip) throw ApiError.notFound("Trip not found");
    if (trip.user_id !== req.user.id) throw ApiError.forbidden("You don't have access to this trip");

    const weather = await weatherService.getWeatherForDestination(trip.destination);
    return sendSuccess(res, { data: { weather } });
  }),

  getForDestination: asyncHandler(async (req, res) => {
    const weather = await weatherService.getWeatherForDestination(req.query.destination);
    return sendSuccess(res, { data: { weather } });
  }),
};
