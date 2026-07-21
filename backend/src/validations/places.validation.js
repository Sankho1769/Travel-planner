import { z } from "zod";
import { CATEGORY_TYPE_MAP } from "../services/places.service.js";

const categoryKeys = Object.keys(CATEGORY_TYPE_MAP);

export const tripPlacesSchema = z.object({
  params: z.object({ id: z.string().uuid("Invalid trip id") }),
  query: z.object({
    categories: z
      .string()
      .min(1, "At least one category is required")
      .transform((val) => val.split(",").map((c) => c.trim()))
      .refine((arr) => arr.every((c) => categoryKeys.includes(c)), {
        message: `Categories must be one of: ${categoryKeys.join(", ")}`,
      }),
    radius: z.coerce.number().int().min(500).max(20000).optional().default(3000),
  }),
});
