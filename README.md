# Assignment 3 - Events API with PostgreSQL & External Weather API

- **Student:** Vladislav Astashov
- **Group:** SE-2537
- **Last digit of Student ID:** 5
- **Variant:** 5 — Events (`/api/events`), Registrations (`/api/events/:id/registrations`), Open-Meteo Weather (`GET /api/events/:id/weather`)

## Setup from Zero

Requirements: **Node.js 22+**, **PostgreSQL 14+**, `psql` (or WebStorm Database / pgAdmin).

1. **Create the PostgreSQL database:**

```bash
psql -U postgres -c "CREATE DATABASE events_db;"
```

2. **Create tables and constraints (`db/schema.sql`):**

```bash
psql -U postgres -d events_db -f db/schema.sql
```

3. **Insert seed data (`db/seed.sql` — 5 events and 10 registrations across 4 events):**

```bash
psql -U postgres -d events_db -f db/seed.sql
```

4. **Configure environment variables:**

Copy `.env.example` to `.env` and set your PostgreSQL password in `DATABASE_URL`:

```bash
cp .env.example .env
```

*(On Windows PowerShell: `Copy-Item .env.example .env`)*

```env
PORT=3000
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/events_db
```

5. **Install dependencies and run:**

```bash
npm install
npm start
```

Development mode (auto-reload):

```bash
npm run dev
```

## ER Diagram

One event can have many registrations (**1:N** relationship: `registrations.event_id` references `events.id` with `ON DELETE CASCADE`).

![ER Diagram](docs/er-diagram.png)

## Endpoints

| Method | Path | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/` | API info | 200 | 405 |
| GET | `/api/events` | Get all events | 200 | 405 |
| GET | `/api/events?city=<value>` | Filter events by city (case-insensitive SQL `WHERE`) | 200 | 405 |
| GET | `/api/events/:id` | Get one event with its `registrations` array | 200 | 404, 405 |
| POST | `/api/events` | Create an event | 201 + `Location` | 400 |
| PUT | `/api/events/:id` | Replace an event (all required fields) | 200 | 400, 404 |
| PATCH | `/api/events/:id` | Partially update an event (sent fields only) | 200 | 400, 404 |
| DELETE | `/api/events/:id` | Delete an event (cascades to registrations) | 204 | 404 |
| GET | `/api/events/:id/registrations` | List registrations for an event | 200 | 404, 405 |
| POST | `/api/events/:id/registrations` | Create a registration for an event | 201 + `Location` | 400, 404 |
| DELETE | `/api/events/:id/registrations/:registrationId` | Delete a registration belonging to the event | 204 | 404, 405 |
| GET | `/api/events/:id/weather` | Get weather forecast for the event's city and date | 200 | 404, 405, 502, 504 |

## External API

`GET /api/events/:id/weather` calls the free, keyless **Open-Meteo** API from `src/services/weather.service.js` using Node's built-in `fetch` with a 5-second timeout (`AbortSignal.timeout(5000)`):

1. **Geocoding:** `https://geocoding-api.open-meteo.com/v1/search?name=<city>&count=1&language=en&format=json` — resolves the event's `city` to `latitude` and `longitude`.
2. **Daily Forecast:** `https://api.open-meteo.com/v1/forecast?latitude=<lat>&longitude=<lon>&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&start_date=<YYYY-MM-DD>&end_date=<YYYY-MM-DD>&timezone=auto` — fetches daily weather for the event's `date`.

**Response format** (never raw external JSON):

```json
{
  "data": {
    "eventId": "c9f1a8e4-3d72-4b15-9a61-2f8e4c1d7b03",
    "city": "Astana",
    "date": "2027-01-01",
    "minTempC": -15.9,
    "maxTempC": -8.5,
    "precipitationMm": 0
  }
}
```

**Failure status codes:**
- **`404 Not Found`** — event does not exist or has an invalid UUID; city not found by Open-Meteo geocoding; or event date is outside Open-Meteo's forecast range.
- **`502 Bad Gateway`** — Open-Meteo is unreachable, returns a non-OK status, or returns invalid JSON (external error messages are never exposed to the client).
- **`504 Gateway Timeout`** — Open-Meteo does not respond within 5 seconds (`TimeoutError` / `AbortError`).

## What Changed Since Assignment 2

- **Replaced JSON file storage with PostgreSQL:** Removed `data/events.json` and `fs/promises`, added `src/db.js` (`pg` Pool from `DATABASE_URL`), `db/schema.sql`, `db/seed.sql`, and `.env.example`, and rewrote `src/models/events.model.js` using parameterized SQL queries (`$1, $2, ...`), SQL `WHERE LOWER(city) = LOWER($1)` filtering, UUID validation (`404` on invalid UUID), and `snake_case` ↔ `camelCase` mapping.
- **Added related resource (`registrations`):** Added `src/models/registrations.model.js`, `src/controllers/registrations.controller.js`, and `src/routes/registrations.routes.js` mounted at `/api/events/:id/registrations`, reusing the existing `validate` middleware from Assignment 2.
- **Added external API service layer:** Added `src/services/weather.service.js` and `GET /api/events/:id/weather`, and updated `src/middleware/errorHandler.js` to handle operational `404`/`502`/`504` errors while keeping unexpected DB errors at `500` with `requestId`.
- **Why the controllers barely changed:** Because Assignment 2 strictly separated MVC layers, `events.controller.js` never accessed `fs` directly — it only read `req` and called async methods on `events.model.js`. Swapping the file-based model for PostgreSQL kept the same method contracts and JSON response shape, so `events.controller.js` only needed to embed `registrations` in `getEventById` and add `getEventWeather`.

## Postman Collection Runner

Import `postman/assignment3.postman_collection.json` (Collection v2.1) into Postman and run it top-to-bottom in the Collection Runner. Every request includes `pm.test(...)` assertions, and created IDs are chained via `pm.collectionVariables.set(...)` so all 40 tests pass without manual edits.

![Postman Collection Runner - All 40 Tests Passed](docs/postman-runner.png)

## AI Usage Statement

I used an AI assistant to clarify assignment requirements, discuss PostgreSQL schema design, MVC service-layer structure, and review edge cases in validation, error handling, and Postman tests.
