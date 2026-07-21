import apiClient from "./apiClient.js";

export const hotelApi = {
  search: (params) => apiClient.get("/hotels/search", { params }),
};
