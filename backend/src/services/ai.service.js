import { tripRepository } from "../repositories/trip.repository.js";
import { tripDayRepository } from "../repositories/tripDay.repository.js";
import { aiClient } from "./ai/aiClient.js";
import { buildItineraryPrompt } from "../prompts/itinerary.prompt.js";
import { ApiError } from "../utils/ApiError.js";

function assertOwnership(trip, userId) {
  if (!trip) throw ApiError.notFound("Trip not found");
  if (trip.user_id !== userId) throw ApiError.forbidden("You don't have access to this trip");
}

function validateShape(result, expectedDays) {
  if (!result || !Array.isArray(result.days)) {
    throw ApiError.internal("AI response was missing a 'days' array");
  }
  if (result.days.length !== expectedDays) {
    // Don't hard-fail on an off-by-one from the model — clamp/pad instead
    // of throwing away an otherwise-usable itinerary.
    result.days = result.days.slice(0, expectedDays);
  }
  result.days.forEach((day, i) => {
    if (typeof day.dayNumber !== "number") day.dayNumber = i + 1;
  });
  if (!result.budgetBreakdown || typeof result.budgetBreakdown !== "object") {
    result.budgetBreakdown = { hotel: 0, food: 0, transport: 0, activities: 0 };
  }
  if (!Array.isArray(result.packingList)) {
    result.packingList = [];
  }
  return result;
}

export const aiService = {
  async generateItinerary(userId, tripId) {
    const trip = await tripRepository.findById(tripId);
    assertOwnership(trip, userId);

    const { system, user, numDays } = buildItineraryPrompt(trip);
    const raw = await aiClient.completeJson({ system, user });
    const result = validateShape(raw, numDays);

    const days = await tripDayRepository.replaceForTrip(tripId, result.days);
    const updatedTrip = await tripRepository.saveAiResults(tripId, {
      budgetBreakdown: result.budgetBreakdown,
      packingList: result.packingList,
    });

    return { trip: updatedTrip, days };
  },

  async getItinerary(userId, tripId) {
    const trip = await tripRepository.findById(tripId);
    assertOwnership(trip, userId);
    const days = await tripDayRepository.listByTrip(tripId);
    return { trip, days };
  },
};
