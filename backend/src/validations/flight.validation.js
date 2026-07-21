import { z } from "zod";

const iataCode = z
  .string()
  .trim()
  .toUpperCase()
  .length(3, "Use a 3-letter IATA airport code (e.g. JFK)");

export const searchFlightsSchema = z.object({
  query: z.object({
    origin: iataCode,
    destination: iataCode,
    departureDate: z.coerce.date({ errorMap: () => ({ message: "Valid departure date is required" }) }),
    returnDate: z.coerce.date().optional(),
    adults: z.coerce.number().int().min(1).max(9).optional().default(1),
  }),
});

export const airportSearchSchema = z.object({
  query: z.object({
    keyword: z.string().trim().min(2, "Enter at least 2 characters"),
  }),
});
