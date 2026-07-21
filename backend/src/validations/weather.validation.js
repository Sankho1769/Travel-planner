import { z } from "zod";

export const tripIdParamSchema = z.object({
  params: z.object({ id: z.string().uuid("Invalid trip id") }),
});

export const destinationQuerySchema = z.object({
  query: z.object({
    destination: z.string().trim().min(2, "Destination is required"),
  }),
});
