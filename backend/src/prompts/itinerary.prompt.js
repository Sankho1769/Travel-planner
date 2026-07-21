function daysBetween(start, end) {
  const ms = new Date(end) - new Date(start);
  return Math.max(1, Math.round(ms / 86_400_000) + 1);
}

export const SYSTEM_PROMPT = `You are a meticulous travel planning assistant for a production app.
You always respond with a single JSON object and nothing else — no markdown
fences, no commentary. Estimates should be realistic for the destination and
currency should be assumed USD unless the destination clearly implies
otherwise. Keep text fields concise (1-2 sentences per activity slot).`;

export function buildItineraryPrompt(trip) {
  const numDays = daysBetween(trip.start_date, trip.end_date);

  const userPrompt = `Plan a trip with these details:
- Destination: ${trip.destination}
- Dates: ${trip.start_date} to ${trip.end_date} (${numDays} day(s))
- Travelers: ${trip.travelers}
- Budget: ${trip.budget ? `$${trip.budget}` : "not specified"}
- Interests: ${trip.interests?.length ? trip.interests.join(", ") : "general sightseeing"}
- Transport preference: ${trip.transport_preference || "no preference"}

Return a JSON object with exactly this shape:
{
  "days": [
    {
      "dayNumber": 1,
      "morning": "string",
      "afternoon": "string",
      "evening": "string",
      "estimatedCost": number,
      "travelTime": "string, e.g. '20 min between stops'"
    }
  ],
  "budgetBreakdown": {
    "hotel": number,
    "food": number,
    "transport": number,
    "activities": number
  },
  "packingList": ["string", "..."]
}

Produce exactly ${numDays} entries in "days", numbered 1 through ${numDays}.
All monetary values are numbers in USD, no currency symbols. The packing
list should reflect the destination and trip length (8-15 items).`;

  return { system: SYSTEM_PROMPT, user: userPrompt, numDays };
}
