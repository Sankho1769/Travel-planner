import apiClient from "./apiClient.js";

export const aiApi = {
  generateItinerary: (tripId) => apiClient.post(`/ai/trips/${tripId}/itinerary`),
  getItinerary: (tripId) => apiClient.get(`/ai/trips/${tripId}/itinerary`),
};
