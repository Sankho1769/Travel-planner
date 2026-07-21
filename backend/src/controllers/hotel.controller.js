import { hotelService } from "../services/hotel.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";

function toDateString(d) {
  return d instanceof Date ? d.toISOString().slice(0, 10) : d;
}

export const hotelController = {
  search: asyncHandler(async (req, res) => {
    const { cityCode, checkInDate, checkOutDate, adults } = req.query;
    const result = await hotelService.search({
      cityCode,
      checkInDate: toDateString(checkInDate),
      checkOutDate: toDateString(checkOutDate),
      adults,
    });
    return sendSuccess(res, { data: result });
  }),
};
