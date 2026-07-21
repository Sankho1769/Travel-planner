import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { aiApi } from "../api/aiApi.js";

export function useItinerary(tripId, { enabled = true } = {}) {
  return useQuery({
    queryKey: ["itinerary", tripId],
    queryFn: async () => (await aiApi.getItinerary(tripId)).data.data,
    enabled: Boolean(tripId) && enabled,
  });
}

export function useGenerateItinerary(tripId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => aiApi.generateItinerary(tripId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["itinerary", tripId] });
      queryClient.invalidateQueries({ queryKey: ["trips", tripId] });
      queryClient.invalidateQueries({ queryKey: ["trips"] });
    },
  });
}
