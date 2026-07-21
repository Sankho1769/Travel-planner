import apiClient from "./apiClient.js";

export const expenseApi = {
  create: (payload) => apiClient.post("/expenses", payload),
  list: (tripId) => apiClient.get("/expenses", { params: { tripId } }),
  update: (id, payload) => apiClient.patch(`/expenses/${id}`, payload),
  remove: (id) => apiClient.delete(`/expenses/${id}`),
};
