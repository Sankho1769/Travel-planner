import { useQuery } from "@tanstack/react-query";
import { weatherApi } from "../api/weatherApi.js";

export function useTripWeather(tripId, { enabled = true } = {}) {
  return useQuery({
    queryKey: ["weather", "trip", tripId],
    queryFn: async () => (await weatherApi.getForTrip(tripId)).data.data.weather,
    enabled: Boolean(tripId) && enabled,
    staleTime: 30 * 60 * 1000, // matches the backend's 1hr cache reasonably well
    retry: false, // a bad/unconfigured destination shouldn't retry silently
  });
}
