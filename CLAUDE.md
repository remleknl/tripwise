# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

**Frontend** (React + Vite, port 5173):
```bash
cd frontend && npm run dev
cd frontend && npm run build
cd frontend && npm run lint
```

**Backend** (FastAPI + Uvicorn, port 8000):
```bash
cd backend && uvicorn app.main:app --reload
```

There are no automated tests in this project.

## Architecture

TripWise is a trip planning app where users enter a city and interests to get a personalized multi-day itinerary with map view.

### Backend (`backend/app/`)

**Pattern:** Routers delegate all business logic to services — routers only handle HTTP input/output.

- `routers/plan.py` — Core planning logic: place merging, route splitting by day, rebalancing support stops (cafes/restaurants) across days, building primary and alternative routes
- `services/geoapify.py` — Fetches POIs from Geoapify API; maps Turkish/English interest keywords to Geoapify category strings
- `services/routing.py` — Nearest-neighbor TSP approximation, haversine distance, intensity presets (`relaxed`/`balanced`/`packed` each define stops-per-day and max leg distance)
- `services/landmarks.py` — Fetches well-known landmarks separately and merges them with priority into the main place list
- `services/auth.py` — Custom JWT implementation (no external JWT library); HMAC-SHA256 signed tokens, sha256 password hashing with salt
- `core/database.py` — Raw `sqlite3`, no ORM. All DB access via `get_connection()`.

**Key data flow for `/api/plan`:**
1. Geocode city → fetch POIs from Geoapify + landmarks → merge (landmarks take priority)
2. `build_practical_route()` splits places into primary/alternative pools based on intensity preset
3. `nearest_neighbor_route()` orders each pool by proximity
4. Rebalance cafe/restaurant stops so every day has at least one if the user requested them
5. Return `PlanResponse` with `day_plans`, `alternatives`, `weather`, `metrics`

**DB tables:** `users`, `auth_sessions`, `saved_plans`, `favorite_places`

### Frontend (`frontend/src/`)

**State management:** All application state lives in `Home.jsx` — no external state library. `Home.jsx` is the single orchestrator: it imports and calls every API function and passes data down as props.

**Layout:** `SplitViewLayout` renders a persistent map background (`MapView` with Leaflet) with a sidebar overlay. The sidebar content is swapped by rendering different panel components from `SplitViewPanels.jsx`.

**View panels** (all in `SplitViewPanels.jsx`): `PlannerSidebar`, `RouteSidebar`, `PlaceDetailSidebar`, `SavedPlansSidebar`, `FavoritesSidebar`, `FavoriteDetailSidebar`, `AIPlaceholderSidebar`, `HotelsPlaceholderSidebar`

**API layer:** `api/client.js` — a thin `fetch` wrapper; all calls go through the single `request()` function. The base URL is set via `VITE_API_BASE_URL` env var (defaults to `""`  so requests hit the same origin in prod).

**Utilities:**
- `placeCategories.js` — maps Geoapify `kinds` strings to display labels and accent colors (bilingual TR/EN)
- `placeInsights.js` — estimates visit duration per place type, generates place "story" text
- `placeNames.js` — normalizes place display names

## Environment Variables

**Backend** (`backend/.env`):
- `GEOAPIFY_API_KEY` — required for place/POI fetching
- `AUTH_SECRET_KEY` — HMAC key for JWT signing (defaults to `tripwise-dev-secret` in dev)

**Frontend** (`frontend/.env`):
- `VITE_API_BASE_URL` — backend URL; leave empty when frontend is proxied to backend

## Key Constraints

- **No ORM:** DB access uses raw `sqlite3` with `conn.row_factory = sqlite3.Row`. Keep it that way.
- **Custom JWT:** Auth uses a hand-rolled JWT implementation in `services/auth.py`. Do not add `python-jose` or `PyJWT`.
- **Bilingual support:** Interest keywords and category labels exist in both Turkish and English throughout `geoapify.py`, `placeCategories.js`, and `placeNames.js`. When adding new categories, add both language variants.
- **No router** in frontend: navigation between views is handled by state in `Home.jsx` (no React Router).
