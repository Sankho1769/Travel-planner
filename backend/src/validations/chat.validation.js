import { z } from "zod";

export const sendMessageSchema = z.object({
  body: z.object({
    tripId: z.string().uuid().optional(),
    message: z.string().trim().min(1, "Message can't be empty").max(2000, "Message is too long"),
  }),
});

export const getHistorySchema = z.object({
  query: z.object({
    tripId: z.string().uuid().optional(),
  }),
});
