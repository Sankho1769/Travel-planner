import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chatApi } from "../api/chatApi.js";

const key = (tripId) => ["chat", tripId || "general"];

export function useChatHistory(tripId) {
  return useQuery({
    queryKey: key(tripId),
    queryFn: async () => (await chatApi.getHistory(tripId)).data.data.messages,
  });
}

export function useSendMessage(tripId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (message) => chatApi.sendMessage({ tripId, message }),
    onSuccess: ({ data }) => {
      queryClient.setQueryData(key(tripId), (current = []) => [
        ...current,
        data.data.userMessage,
        data.data.assistantMessage,
      ]);
    },
  });
}
