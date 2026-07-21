import apiClient from "./apiClient.js";

export const userApi = {
  getMe: () => apiClient.get("/users/me"),
  updateMe: (payload) => apiClient.patch("/users/me", payload),
};
