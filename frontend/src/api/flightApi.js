import apiClient from "./apiClient.js";

export const flightApi = {
  search: (params) => apiClient.get("/flights/search", { params }),
  searchAirports: (keyword) => apiClient.get("/flights/airports", { params: { keyword } }),
};
