import { z } from "zod";

const TRANSPORT_OPTIONS = ["flight", "train", "car", "bus", "mixed"];

const tripBody = z
  .object({
    destination: z.string().trim().min(2, "Destination is required").max(200),
    startDate: z.coerce.date({ errorMap: () => ({ message: "Valid start date is required" }) }),
    endDate: z.coerce.date({ errorMap: () => ({ message: "Valid end date is required" }) }),
    budget: z.coerce.number().nonnegative("Budget can't be negative").optional(),
    travelers: z.coerce.number().int().min(1, "At least 1 traveler").default(1),
    interests: z.array(z.string()).default([]),
    transportPreference: z.enum(TRANSPORT_OPTIONS).optional(),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });

export const createTripSchema = z.object({ body: tripBody });

export const updateTripSchema = z.object({
  params: z.object({ id: z.string().uuid("Invalid trip id") }),
  body: z
    .object({
      destination: z.string().trim().min(2).max(200).optional(),
      startDate: z.coerce.date().optional(),
      endDate: z.coerce.date().optional(),
      budget: z.coerce.number().nonnegative().optional(),
      travelers: z.coerce.number().int().min(1).optional(),
      interests: z.array(z.string()).optional(),
      transportPreference: z.enum(TRANSPORT_OPTIONS).optional(),
      status: z.enum(["draft", "planned", "completed"]).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, { message: "Provide at least one field to update" }),
});

export const tripIdParamSchema = z.object({
  params: z.object({ id: z.string().uuid("Invalid trip id") }),
});

export const listTripsQuerySchema = z.object({
  query: z.object({
    filter: z.enum(["upcoming", "all"]).optional().default("all"),
    limit: z.coerce.number().int().min(1).max(50).optional().default(20),
  }),
});
