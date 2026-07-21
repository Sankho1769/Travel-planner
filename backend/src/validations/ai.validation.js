import { z } from "zod";

export const tripIdParamSchema = z.object({
  params: z.object({ id: z.string().uuid("Invalid trip id") }),
});
