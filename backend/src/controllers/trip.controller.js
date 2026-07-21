import { tripService } from "../services/trip.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import { env } from "../config/env.js";

export const tripController = {
  create: asyncHandler(async (req, res) => {
    const trip = await tripService.createTrip(req.user.id, req.body);
    return sendSuccess(res, { statusCode: 201, message: "Trip created", data: { trip } });
  }),

  list: asyncHandler(async (req, res) => {
    const trips = await tripService.listTrips(req.user.id, req.query);
    return sendSuccess(res, { data: { trips } });
  }),

  getById: asyncHandler(async (req, res) => {
    const trip = await tripService.getTrip(req.user.id, req.params.id);
    return sendSuccess(res, { data: { trip } });
  }),

  update: asyncHandler(async (req, res) => {
    const trip = await tripService.updateTrip(req.user.id, req.params.id, req.body);
    return sendSuccess(res, { message: "Trip updated", data: { trip } });
  }),

  remove: asyncHandler(async (req, res) => {
    await tripService.deleteTrip(req.user.id, req.params.id);
    return sendSuccess(res, { message: "Trip deleted" });
  }),

  duplicate: asyncHandler(async (req, res) => {
    const trip = await tripService.duplicateTrip(req.user.id, req.params.id);
    return sendSuccess(res, { statusCode: 201, message: "Trip duplicated", data: { trip } });
  }),

  share: asyncHandler(async (req, res) => {
    const token = await tripService.createShareLink(req.user.id, req.params.id);
    return sendSuccess(res, {
      message: "Share link ready",
      data: { shareUrl: `${env.clientUrl}/trips/shared/${token}` },
    });
  }),

  // Public — no authenticate middleware on this route.
  getShared: asyncHandler(async (req, res) => {
    const trip = await tripService.getSharedTrip(req.params.token);
    return sendSuccess(res, { data: { trip } });
  }),
};
