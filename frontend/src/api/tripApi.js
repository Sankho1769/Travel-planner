import apiClient from "./apiClient.js";

export const tripApi = {
  create: (payload) => apiClient.post("/trips", payload),
  list: (params) => apiClient.get("/trips", { params }),
  getById: (id) => apiClient.get(`/trips/${id}`),
  update: (id, payload) => apiClient.patch(`/trips/${id}`, payload),
  remove: (id) => apiClient.delete(`/trips/${id}`),
  duplicate: (id) => apiClient.post(`/trips/${id}/duplicate`),
  share: (id) => apiClient.post(`/trips/${id}/share`),
  getShared: (token) => apiClient.get(`/trips/shared/${token}`),
};
