import apiClient from "./apiClient.js";

export const chatApi = {
  getHistory: (tripId) => apiClient.get("/chat/messages", { params: tripId ? { tripId } : {} }),
  sendMessage: (payload) => apiClient.post("/chat/messages", payload),
};
