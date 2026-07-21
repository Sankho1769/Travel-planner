import { useQuery } from "@tanstack/react-query";
import { flightApi } from "../api/flightApi.js";

export function useFlightSearch(params, { enabled = true } = {}) {
  return useQuery({
    queryKey: ["flights", "search", params],
    queryFn: async () => (await flightApi.search(params)).data.data,
    enabled: enabled && Boolean(params.origin && params.destination && params.departureDate),
    retry: false,
  });
}

export function useAirportSearch(keyword) {
  return useQuery({
    queryKey: ["flights", "airports", keyword],
    queryFn: async () => (await flightApi.searchAirports(keyword)).data.data.airports,
    enabled: keyword.trim().length >= 2,
    staleTime: 10 * 60 * 1000,
  });
}
