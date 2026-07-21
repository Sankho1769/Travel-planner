# AI Travel Planner

Production-ready AI travel planning app: itinerary generation, live weather,
maps, flights, hotels, budgeting, and a travel assistant chatbot.

## Stack
- **Frontend:** React (Vite), React Router, Tailwind CSS, Shadcn UI, TanStack Query, React Hook Form + Zod, Axios
- **Backend:** Node.js, Express (MVC + service layer), JWT auth with refresh tokens
- **Database:** Supabase (PostgreSQL)
- **Deploy:** Docker, AWS App Runner (ECR, CloudWatch, Secrets Manager)

## Project structure
```
ai-travel-planner/
├── frontend/          React app (Vite)
│   └── src/
│       ├── components/ui/  layouts/  pages/
│       ├── hooks/  context/  services/  api/  utils/  assets/  styles/
├── backend/           Express API
│   └── src/
│       ├── controllers/  routes/  middleware/  services/
│       ├── repositories/  config/  utils/  validations/  database/  prompts/
│       ├── app.js  server.js
├── infra/             IAM policies, App Runner service templates, secrets template
├── scripts/deploy/    ECR/App Runner/Secrets Manager deploy scripts
├── .github/workflows/ CI/CD (build + push + deploy on push to main)
├── DEPLOYMENT.md      Full AWS App Runner deployment guide
└── docker-compose.yml
```

## Phase 1
- Project scaffolding for both apps, Tailwind + Shadcn design tokens
- Express app with security middleware, centralized error handling,
  global response wrapper, rate limiting, and structured logging
- Supabase client + initial `users` table schema
- `GET /api/health` verifies the server and database connection
- Docker for both services + docker-compose for local dev

## Phase 2 (this delivery)
- JWT auth: register, login, logout, refresh — access token in memory/localStorage, refresh token in an httpOnly cookie, rotated on every use and revocable in the DB
- Forgot/reset password flow (reset link is logged to the console for now — no email provider is wired yet; `emailService.sendPasswordResetEmail` is the single seam to swap in SES/Resend/SendGrid later)
- `authenticate` middleware (verifies access token) + `authorize` middleware (role checks) for future protected/admin routes
- Frontend: Login, Register, Forgot/Reset Password pages (React Hook Form + Zod), `ProtectedRoute` guard, session bootstrap on page load, Axios 401→refresh→retry interceptor, a minimal toast system and Shadcn-style Button/Input/Label/Card primitives
- `/dashboard` is now a real protected route (placeholder content — Phase 3 builds it out)

## Local setup

### 1. Backend
```bash
cd backend
cp .env.example .env      # fill in Supabase + JWT secrets
npm install
npm run dev                # http://localhost:5000
```
Run the SQL files in `src/database/` **in order** (`schema.sql`, `002_auth.sql`, `003_trips.sql`, `004_ai_itinerary.sql`, `005_weather.sql`, `006_flights.sql`, `007_hotels.sql`, `008_places.sql`, `009_expenses.sql`, `010_chat.sql`) in the Supabase SQL editor before starting the server.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

### 3. Verify
- `http://localhost:5000/api/health` → `{ "success": true, "data": { "server": "ok", "database": "ok" } }`
- Visit `http://localhost:5173/register`, create an account, and you'll land on `/dashboard` with the widget grid and a working profile editor.

## Docker (both services)
```bash
docker compose up --build
```
Frontend: http://localhost:5173 · Backend: http://localhost:5000

## Phase 3 (this delivery)
- Dashboard shell: topbar with dark-mode toggle and a user menu (edit profile / log out), built on a new `DashboardLayout`
- Widget grid: real **Profile** card wired to `/users/me`; **Upcoming Trips**, **Saved Trips**, **Budget Summary**, **Weather**, **AI Suggestions**, **Recent Searches** are polished empty states — each labeled with the phase that fills it in, so nothing here needs to change shape later, just get data
- `/profile` page to edit name/avatar (`PATCH /api/users/me`)
- Route-level code splitting (`React.lazy` + `Suspense`) for every page, with a shared loading fallback

## Phase 4 (this delivery)
- `trips` table (destination, dates, budget, travelers, interests, transport preference, status, optional share token)
- Trip CRUD: create, list (`?filter=upcoming|all`), get, update, delete, **duplicate**, **share** (generates a public read-only link at `/trips/shared/:token`, no login required)
- Ownership is enforced in the service layer — every read/write checks `trip.user_id` against the authenticated user
- Frontend: `/trips/new` planner form (destination, dates, budget, travelers, interest picker, transport preference), `/trips` list, `/trips/:id` detail page with duplicate/delete/share actions and a **disabled "Generate itinerary" button** (wired up in Phase 5), public `/trips/shared/:token` view
- Dashboard's **Upcoming Trips**, **Saved Trips**, and **Recent Searches** widgets are now live — no more empty states for those three

## Phase 5 (this delivery)
- AI itinerary generation via OpenAI (`gpt-4o-mini`, JSON-mode response): day-by-day plan (morning/afternoon/evening, estimated cost, travel time), a budget breakdown (hotel/food/transport/activities), and a packing list — one call, persisted together
- New `trip_days` table + `budget_breakdown`/`packing_list`/`ai_generated_at` columns on `trips`
- `POST /api/ai/trips/:id/itinerary` generates (rate-limited to 15/hour — these calls cost money), `GET /api/ai/trips/:id/itinerary` reads it back; both ownership-checked
- The provider call is isolated in `services/ai/aiClient.js` — swapping to Gemini later means changing one file, not every place that generates content
- `/trips/:id` now has a working "Generate itinerary" button that renders real day cards, budget, and packing list, plus "Regenerate" once one exists
- Dashboard's **AI Suggestions** widget nudges toward trips missing an itinerary; **Budget Summary** now totals AI-estimated budgets across trips — all seven dashboard widgets are live

**Requires `OPENAI_API_KEY`** in `backend/.env` — without it, generation returns a clear error instead of failing silently.

## Phase 6 (this delivery)
- Weather via OpenWeather: geocodes the trip's destination, then pulls current conditions + 7-day forecast (One Call API 3.0) — temperature, feels-like, humidity, and a rain alert when any of the next 7 days has ≥50% precipitation chance
- Responses are cached per destination for 1 hour in a new `weather_cache` table, so repeated dashboard/trip-detail views don't re-hit the API
- `GET /api/weather/trips/:id` (ownership-checked) and `GET /api/weather?destination=` for ad-hoc lookups
- `/trips/:id` now shows a full weather card (current + 7-day strip + rain banner); the dashboard **Weather** widget shows a compact forecast for your nearest upcoming trip — the last empty-state widget is now live, so all 7 are real

**Requires `OPENWEATHER_API_KEY`** in `backend/.env`. Note: the current/forecast data uses OpenWeather's **One Call API 3.0**, which needs the free "One Call by Call" subscription enabled on your OpenWeather account (1,000 calls/day free) — a plain API key from the old free tier alone won't authorize this endpoint.

## Phase 7 (this delivery)
- Flight search via Amadeus (test environment): OAuth2 client-credentials token caching, flight offers search, and an airport/city autocomplete so users search by name instead of memorizing IATA codes
- Results are categorized into **Cheapest**, **Fastest**, and **Best Value** (a weighted price/duration score), plus an "All results" tab — matching the spec's three named views
- Search responses are cached for 15 minutes in `flights_cache` (short TTL — unlike weather, prices move fast)
- New `/flights` page, linked from the dashboard nav

**Requires `AMADEUS_API_KEY` and `AMADEUS_API_SECRET`** in `backend/.env` (self-service test-environment keys from the Amadeus for Developers portal — free, no card required for the test API).

## Phase 8 (this delivery)
- Hotel search, also via Amadeus (reusing the same OAuth client from Phase 7 rather than adding a second provider): Hotel List API finds hotels in a city + their distance from center, Hotel Offers API prices a subset of them
- Each result shows **rating**, **price**, **distance from city center**, and a **"Book now"** link
- Destination picker reuses the flight search's city/airport autocomplete — one Amadeus location-search endpoint, two consumers
- Client-side sort by price / rating / distance; results cached 30 minutes in `hotels_cache`
- New `/hotels` page, linked from the dashboard nav

**A deliberate substitution, worth knowing about:** the original spec named Booking.com/RapidAPI for hotels. Amadeus was used instead, since it's already integrated (auth, error handling, caching pattern) from Phase 7 — one fewer credential set to manage, one consistent request/error shape. The trade-off: Amadeus's test API isn't live-bookable, so **"Book now" links to a Booking.com search for that hotel name**, not a real reservation flow. `buildBookNowUrl()` in `hotel.service.js` is the one function to replace if you later wire up real Booking.com/RapidAPI booking links.

Uses the same `AMADEUS_API_KEY`/`AMADEUS_API_SECRET` as Phase 7 — nothing new to configure.

## Phase 9 (this delivery)
- Google Maps + Places integration: geocodes the trip's destination, then runs parallel Nearby Search calls per category (hotels, restaurants, tourist attractions, hospitals, ATMs, police for the map; restaurants, cafes, hospitals, metro, gas stations for the nearby-places list)
- One flexible endpoint (`GET /api/places/trips/:id?categories=a,b,c`) serves both features — the two UIs just request different category sets
- Results cached 6 hours per destination+category in `places_cache` — place listings barely change hour to hour, so this is the longest TTL of any cache in the app
- `/trips/:id/map` — full interactive map (`@react-google-maps/api`) with a toggleable, color-coded legend per category and click-to-info markers
- `/trips/:id` gets a new **Nearby Places** card — tabbed lists (not a map) for a lighter-weight glance

**Requires `GOOGLE_MAPS_API_KEY`** in `backend/.env` (needs the Geocoding API and Places API enabled) **and `VITE_GOOGLE_MAPS_API_KEY`** in `frontend/.env` (needs the Maps JavaScript API enabled, and should be restricted by HTTP referrer since it's client-side/public). These can be the same key with both APIs enabled, or split for tighter scoping — your call.

## Phase 10 (this delivery)
- Expense tracking: add/edit/delete expenses against a trip (hotel/food/transport/activities/other), all ownership-checked through the parent trip
- **Estimated vs. actual** bar chart — categories line up with Phase 5's AI `budget_breakdown`, so you can see the AI's upfront guess next to what was really spent
- **Remaining budget** card with a progress bar, computed from the trip's overall `budget` (set in Phase 4's planner) minus total logged expenses
- New `expenses` table; `/trips/:id` gets an Expenses section (inline add/edit form + list) below the itinerary

*(The dashboard's Budget Summary widget still shows the AI's upfront estimate across trips, not actual spend — real expense tracking is trip-scoped by nature, so it lives on trip detail rather than being aggregated across every trip on the dashboard.)*

## Phase 11 (this delivery)
- Travel assistant chatbot: floating widget available on every authenticated page, powered by the same OpenAI integration from Phase 5 (a new `completeText` method alongside the JSON-mode one used for itineraries)
- **Context-aware automatically** — open it while viewing `/trips/:id` and it scopes the conversation (and the system prompt) to that trip's destination, dates, and interests; open it anywhere else and it's a general travel assistant
- Conversation history persists per user (and per trip, when scoped) in a new `chat_messages` table, so reopening the widget picks up where you left off
- Handles the spec's named use cases — restaurant suggestions, safety advice, currency/tipping tips, local transport guidance — as one open-ended chat rather than four separate buttons, since a real conversation handles follow-ups better than four canned queries would
- Rate-limited at 60 messages/hour (more generous than itinerary generation, since a chat reply is a lighter request)

Uses the same `OPENAI_API_KEY` as Phase 5 — nothing new to configure.

## Phase 12 (this delivery) — Deployment
- Both Dockerfiles get `HEALTHCHECK` directives; the frontend Dockerfile now accepts `VITE_API_BASE_URL`/`VITE_GOOGLE_MAPS_API_KEY` as **build args**, since Vite compiles them into the static bundle rather than reading them at container runtime
- `infra/` — IAM trust/permission policies (ECR access role, instance role scoped to just this app's secret) and App Runner `create-service` JSON templates for both services, with App Runner's own health check wired to `GET /api/health`
- `scripts/deploy/` — idempotent scripts for one-time setup (ECR repos + IAM roles), Secrets Manager, and image build/push/deploy, in the order the backend-before-frontend dependency actually requires
- `.github/workflows/` — CI/CD that builds, pushes to ECR, and triggers an App Runner deployment on every push to `main` that touches the relevant folder
- **CloudWatch** needs no setup — App Runner ships container logs there automatically; the backend's Winston logger already writes JSON in production, so Logs Insights queries work immediately
- Full walkthrough, including the backend→frontend ordering, CORS closing-the-loop step, rollback, and cost notes: **[DEPLOYMENT.md](./DEPLOYMENT.md)**

## Roadmap
| Phase | Scope |
|---|---|
| 1 | Project setup ✅ |
| 2 | Authentication ✅ |
| 3 | Dashboard ✅ |
| 4 | Trip Planner ✅ |
| 5 | AI integration ✅ |
| 6 | Weather ✅ |
| 7 | Flights ✅ |
| 8 | Hotels ✅ |
| 9 | Maps & nearby places ✅ |
| 10 | Expense tracker ✅ |
| 11 | Travel assistant chatbot ✅ |
| 12 | Deployment ✅ |

All 12 phases are complete.
