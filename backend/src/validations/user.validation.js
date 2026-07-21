import { z } from "zod";

export const updateProfileSchema = z.object({
  body: z
    .object({
      fullName: z.string().trim().min(2, "Name is too short").max(100).optional(),
      avatarUrl: z.string().trim().url("Must be a valid URL").optional(),
    })
    .refine((data) => data.fullName !== undefined || data.avatarUrl !== undefined, {
      message: "Provide at least one field to update",
    }),
});
