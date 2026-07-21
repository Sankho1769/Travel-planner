import { chatRepository } from "../repositories/chat.repository.js";
import { tripRepository } from "../repositories/trip.repository.js";
import { aiClient } from "./ai/aiClient.js";
import { buildChatSystemPrompt } from "../prompts/chat.prompt.js";
import { ApiError } from "../utils/ApiError.js";

const HISTORY_WINDOW = 12; // recent messages sent to the model for context

async function resolveTrip(userId, tripId) {
  if (!tripId) return null;
  const trip = await tripRepository.findById(tripId);
  if (!trip) throw ApiError.notFound("Trip not found");
  if (trip.user_id !== userId) throw ApiError.forbidden("You don't have access to this trip");
  return trip;
}

export const chatService = {
  async getHistory(userId, tripId) {
    return chatRepository.listForConversation(userId, tripId);
  },

  async sendMessage(userId, { tripId, message }) {
    const trip = await resolveTrip(userId, tripId);

    const userMessage = await chatRepository.insert(userId, tripId, "user", message);

    const history = await chatRepository.listForConversation(userId, tripId, HISTORY_WINDOW);
    const messages = history.map((m) => ({ role: m.role, content: m.content }));

    const reply = await aiClient.completeText({
      system: buildChatSystemPrompt(trip),
      messages,
    });

    const assistantMessage = await chatRepository.insert(userId, tripId, "assistant", reply);

    return { userMessage, assistantMessage };
  },
};
