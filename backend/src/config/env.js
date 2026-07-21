import "dotenv/config";

const required = [
  "PORT",
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
];

function getEnv(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    // Only throw in non-test environments so CI/unit tests can stub config.
    if (process.env.NODE_ENV !== "test") {
      throw new Error(`Missing required environment variable: ${name}`);
    }
  }
  return value;
}

// Validate required vars once at boot, outside test mode.
if (process.env.NODE_ENV !== "test") {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }
}

export const env = {
  nodeEnv: getEnv("NODE_ENV", "development"),
  port: Number(getEnv("PORT", "5000")),
  clientUrl: getEnv("CLIENT_URL", "http://localhost:5173"),

  supabaseUrl: getEnv("SUPABASE_URL"),
  supabaseServiceRoleKey: getEnv("SUPABASE_SERVICE_ROLE_KEY"),

  jwtAccessSecret: getEnv("JWT_ACCESS_SECRET"),
  jwtRefreshSecret: getEnv("JWT_REFRESH_SECRET"),
  jwtAccessExpiry: getEnv("JWT_ACCESS_EXPIRY", "15m"),
  jwtRefreshExpiry: getEnv("JWT_REFRESH_EXPIRY", "7d"),

  openaiApiKey: getEnv("OPENAI_API_KEY", ""),
  geminiApiKey: getEnv("GEMINI_API_KEY", ""),
  googleMapsApiKey: getEnv("GOOGLE_MAPS_API_KEY", ""),
  openWeatherApiKey: getEnv("OPENWEATHER_API_KEY", ""),
  amadeusApiKey: getEnv("AMADEUS_API_KEY", ""),
  amadeusApiSecret: getEnv("AMADEUS_API_SECRET", ""),
  rapidApiKey: getEnv("RAPIDAPI_KEY", ""),
  exchangeRateApiKey: getEnv("EXCHANGE_RATE_API_KEY", ""),
};
