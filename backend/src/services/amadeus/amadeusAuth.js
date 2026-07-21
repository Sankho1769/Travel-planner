import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";

const TOKEN_URL = "https://test.api.amadeus.com/v1/security/oauth2/token";

let cachedToken = null;
let expiresAt = 0;

function requireCredentials() {
  if (!env.amadeusApiKey || !env.amadeusApiSecret) {
    throw ApiError.internal(
      "Flight search is not configured. Set AMADEUS_API_KEY and AMADEUS_API_SECRET in the backend .env file."
    );
  }
}

export const amadeusAuth = {
  async getAccessToken() {
    requireCredentials();

    // 60s safety margin so a token doesn't expire mid-request.
    if (cachedToken && Date.now() < expiresAt - 60_000) {
      return cachedToken;
    }

    const res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: env.amadeusApiKey,
        client_secret: env.amadeusApiSecret,
      }),
    });

    if (!res.ok) throw ApiError.internal(`Amadeus authentication failed (${res.status})`);
    const data = await res.json();

    cachedToken = data.access_token;
    expiresAt = Date.now() + data.expires_in * 1000;
    return cachedToken;
  },
};
