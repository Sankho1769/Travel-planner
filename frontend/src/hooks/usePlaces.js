import { useQuery } from "@tanstack/react-query";
import { placesApi } from "../api/placesApi.js";

export function useTripPlaces(tripId, categories, { radius = 3000, enabled = true } = {}) {
  return useQuery({
    queryKey: ["places", "trip", tripId, categories, radius],
    queryFn: async () => (await placesApi.getForTrip(tripId, categories, radius)).data.data,
    enabled: Boolean(tripId) && categories.length > 0 && enabled,
    staleTime: 60 * 60 * 1000,
    retry: false,
  });
}
