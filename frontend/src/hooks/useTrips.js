import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { tripApi } from "../api/tripApi.js";

const tripsKey = (params) => ["trips", params ?? {}];
const tripKey = (id) => ["trips", id];

export function useTrips(params) {
  return useQuery({
    queryKey: tripsKey(params),
    queryFn: async () => (await tripApi.list(params)).data.data.trips,
  });
}

export function useTrip(id) {
  return useQuery({
    queryKey: tripKey(id),
    queryFn: async () => (await tripApi.getById(id)).data.data.trip,
    enabled: Boolean(id),
  });
}

export function useCreateTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => tripApi.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["trips"] }),
  });
}

export function useUpdateTrip(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => tripApi.update(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["trips"] }),
  });
}

export function useDeleteTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => tripApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["trips"] }),
  });
}

export function useDuplicateTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => tripApi.duplicate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["trips"] }),
  });
}

export function useShareTrip() {
  return useMutation({
    mutationFn: (id) => tripApi.share(id),
  });
}
