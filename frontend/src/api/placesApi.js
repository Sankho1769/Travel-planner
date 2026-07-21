import apiClient from "./apiClient.js";

export const placesApi = {
  getForTrip: (tripId, categories, radius) =>
    apiClient.get(`/places/trips/${tripId}`, { params: { categories: categories.join(","), radius } }),
};
