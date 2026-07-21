import apiClient from "./apiClient.js";

export const weatherApi = {
  getForTrip: (tripId) => apiClient.get(`/weather/trips/${tripId}`),
  getForDestination: (destination) => apiClient.get("/weather", { params: { destination } }),
};
