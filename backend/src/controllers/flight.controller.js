import { flightService } from "../services/flight.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";

function toDateString(d) {
  return d instanceof Date ? d.toISOString().slice(0, 10) : d;
}

export const flightController = {
  search: asyncHandler(async (req, res) => {
    const { origin, destination, departureDate, returnDate, adults } = req.query;
    const result = await flightService.search({
      origin,
      destination,
      departureDate: toDateString(departureDate),
      returnDate: returnDate ? toDateString(returnDate) : undefined,
      adults,
    });
    return sendSuccess(res, { data: result });
  }),

  searchAirports: asyncHandler(async (req, res) => {
    const airports = await flightService.searchAirports(req.query.keyword);
    return sendSuccess(res, { data: { airports } });
  }),
};
