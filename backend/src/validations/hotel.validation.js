import { z } from "zod";

export const searchHotelsSchema = z.object({
  query: z.object({
    cityCode: z.string().trim().toUpperCase().length(3, "Use a 3-letter city code (e.g. PAR)"),
    checkInDate: z.coerce.date({ errorMap: () => ({ message: "Valid check-in date is required" }) }),
    checkOutDate: z.coerce.date({ errorMap: () => ({ message: "Valid check-out date is required" }) }),
    adults: z.coerce.number().int().min(1).max(9).optional().default(1),
  }),
});
