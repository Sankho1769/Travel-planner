import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { expenseApi } from "../api/expenseApi.js";

const key = (tripId) => ["expenses", tripId];

export function useExpenses(tripId) {
  return useQuery({
    queryKey: key(tripId),
    queryFn: async () => (await expenseApi.list(tripId)).data.data,
    enabled: Boolean(tripId),
  });
}

export function useCreateExpense(tripId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => expenseApi.create({ tripId, ...payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(tripId) }),
  });
}

export function useUpdateExpense(tripId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => expenseApi.update(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(tripId) }),
  });
}

export function useDeleteExpense(tripId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => expenseApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(tripId) }),
  });
}
