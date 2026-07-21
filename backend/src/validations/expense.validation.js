import { z } from "zod";

const CATEGORIES = ["hotel", "food", "transport", "activities", "other"];

export const createExpenseSchema = z.object({
  body: z.object({
    tripId: z.string().uuid("Invalid trip id"),
    category: z.enum(CATEGORIES),
    description: z.string().trim().max(200).optional(),
    amount: z.coerce.number().nonnegative("Amount can't be negative"),
    expenseDate: z.coerce.date().optional(),
  }),
});

export const updateExpenseSchema = z.object({
  params: z.object({ id: z.string().uuid("Invalid expense id") }),
  body: z
    .object({
      category: z.enum(CATEGORIES).optional(),
      description: z.string().trim().max(200).optional(),
      amount: z.coerce.number().nonnegative().optional(),
      expenseDate: z.coerce.date().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, { message: "Provide at least one field to update" }),
});

export const expenseIdParamSchema = z.object({
  params: z.object({ id: z.string().uuid("Invalid expense id") }),
});

export const listExpensesQuerySchema = z.object({
  query: z.object({
    tripId: z.string().uuid("Invalid trip id"),
  }),
});
