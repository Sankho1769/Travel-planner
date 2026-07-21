import { expenseRepository } from "../repositories/expense.repository.js";
import { tripRepository } from "../repositories/trip.repository.js";
import { ApiError } from "../utils/ApiError.js";

async function assertTripOwnership(userId, tripId) {
  const trip = await tripRepository.findById(tripId);
  if (!trip) throw ApiError.notFound("Trip not found");
  if (trip.user_id !== userId) throw ApiError.forbidden("You don't have access to this trip");
  return trip;
}

async function assertExpenseOwnership(userId, expenseId) {
  const expense = await expenseRepository.findById(expenseId);
  if (!expense) throw ApiError.notFound("Expense not found");
  if (expense.user_id !== userId) throw ApiError.forbidden("You don't have access to this expense");
  return expense;
}

export const expenseService = {
  async createExpense(userId, { tripId, ...payload }) {
    await assertTripOwnership(userId, tripId);
    return expenseRepository.create(userId, tripId, payload);
  },

  async listForTrip(userId, tripId) {
    const trip = await assertTripOwnership(userId, tripId);
    const expenses = await expenseRepository.listByTrip(tripId);
    return { expenses, trip };
  },

  async updateExpense(userId, expenseId, payload) {
    await assertExpenseOwnership(userId, expenseId);
    return expenseRepository.update(expenseId, payload);
  },

  async deleteExpense(userId, expenseId) {
    await assertExpenseOwnership(userId, expenseId);
    await expenseRepository.delete(expenseId);
  },
};
