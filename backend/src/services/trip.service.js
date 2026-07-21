import crypto from "crypto";
import { tripRepository } from "../repositories/trip.repository.js";
import { ApiError } from "../utils/ApiError.js";

function assertOwnership(trip, userId) {
  if (!trip) throw ApiError.notFound("Trip not found");
  if (trip.user_id !== userId) throw ApiError.forbidden("You don't have access to this trip");
}

export const tripService = {
  async createTrip(userId, payload) {
    return tripRepository.create(userId, payload);
  },

  async listTrips(userId, { filter = "all", limit = 20 } = {}) {
    return tripRepository.listByUser(userId, { upcomingOnly: filter === "upcoming", limit });
  },

  async getTrip(userId, tripId) {
    const trip = await tripRepository.findById(tripId);
    assertOwnership(trip, userId);
    return trip;
  },

  async updateTrip(userId, tripId, payload) {
    const trip = await tripRepository.findById(tripId);
    assertOwnership(trip, userId);
    return tripRepository.update(tripId, payload);
  },

  async deleteTrip(userId, tripId) {
    const trip = await tripRepository.findById(tripId);
    assertOwnership(trip, userId);
    await tripRepository.delete(tripId);
  },

  async duplicateTrip(userId, tripId) {
    const trip = await tripRepository.findById(tripId);
    assertOwnership(trip, userId);

    return tripRepository.create(userId, {
      destination: `${trip.destination} (copy)`,
      startDate: trip.start_date,
      endDate: trip.end_date,
      budget: trip.budget ?? undefined,
      travelers: trip.travelers,
      interests: trip.interests,
      transportPreference: trip.transport_preference ?? undefined,
    });
  },

  async createShareLink(userId, tripId) {
    const trip = await tripRepository.findById(tripId);
    assertOwnership(trip, userId);

    const token = trip.share_token || crypto.randomBytes(16).toString("hex");
    if (!trip.share_token) {
      await tripRepository.setShareToken(tripId, token);
    }
    return token;
  },

  async getSharedTrip(token) {
    const trip = await tripRepository.findByShareToken(token);
    if (!trip) throw ApiError.notFound("This shared trip link is invalid");
    return trip;
  },
};
