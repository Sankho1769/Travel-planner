import { expenseService } from "../services/expense.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";

export const expenseController = {
  create: asyncHandler(async (req, res) => {
    const expense = await expenseService.createExpense(req.user.id, req.body);
    return sendSuccess(res, { statusCode: 201, message: "Expense added", data: { expense } });
  }),

  list: asyncHandler(async (req, res) => {
    const { expenses, trip } = await expenseService.listForTrip(req.user.id, req.query.tripId);
    return sendSuccess(res, { data: { expenses, trip: { budget: trip.budget, budgetBreakdown: trip.budget_breakdown } } });
  }),

  update: asyncHandler(async (req, res) => {
    const expense = await expenseService.updateExpense(req.user.id, req.params.id, req.body);
    return sendSuccess(res, { message: "Expense updated", data: { expense } });
  }),

  remove: asyncHandler(async (req, res) => {
    await expenseService.deleteExpense(req.user.id, req.params.id);
    return sendSuccess(res, { message: "Expense deleted" });
  }),
};
