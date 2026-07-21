import OpenAI from "openai";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

let client = null;

function getClient() {
  if (!env.openaiApiKey) {
    throw ApiError.internal(
      "AI features are not configured. Set OPENAI_API_KEY in the backend .env file."
    );
  }
  if (!client) client = new OpenAI({ apiKey: env.openaiApiKey });
  return client;
}

export const aiClient = {
  /**
   * Sends a system+user prompt and expects a single JSON object back.
   * Throws ApiError.internal on network/provider failure or malformed JSON —
   * callers don't need to know which provider is behind this.
   */
  async completeJson({ system, user, model = "gpt-4o-mini", temperature = 0.7 }) {
    const openai = getClient();

    let response;
    try {
      response = await openai.chat.completions.create({
        model,
        temperature,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      });
    } catch (err) {
      throw ApiError.internal(`AI provider request failed: ${err.message}`);
    }

    const raw = response.choices?.[0]?.message?.content;
    if (!raw) throw ApiError.internal("AI provider returned an empty response");

    try {
      return JSON.parse(raw);
    } catch {
      throw ApiError.internal("AI provider returned malformed JSON");
    }
  },

  /**
   * Plain conversational completion — takes a system prompt and a
   * {role, content} message history, returns the assistant's reply text.
   * Used by the chatbot, which doesn't need structured JSON back.
   */
  async completeText({ system, messages, model = "gpt-4o-mini", temperature = 0.7 }) {
    const openai = getClient();

    let response;
    try {
      response = await openai.chat.completions.create({
        model,
        temperature,
        messages: [{ role: "system", content: system }, ...messages],
      });
    } catch (err) {
      throw ApiError.internal(`AI provider request failed: ${err.message}`);
    }

    const reply = response.choices?.[0]?.message?.content;
    if (!reply) throw ApiError.internal("AI provider returned an empty response");
    return reply;
  },
};
