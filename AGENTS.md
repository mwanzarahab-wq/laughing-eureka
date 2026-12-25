# AGENTS.md

Guidance for AI agents and developers working on **Funn**, a discovery app for
restaurants, parks, and cool spots with ratings, reviews, and menus.

## Architecture

- **TanStack Start** (React 19 + TanStack Router, file-based routing) served on
  Netlify. Vite 7 build, Tailwind CSS 4 styling.
- **Data flow**: Route `loader`s and client mutations call **server functions**
  in `src/server/spots.functions.ts`. Those functions are the ONLY place that
  touches the database. Loaders are isomorphic, so they must never import the DB
  client directly — always go through a server function.
- **Persistence**: Netlify Database (Postgres) via Drizzle ORM. Schema is in
  `db/schema.ts`; the client is `db/index.ts` (`drizzle-orm/netlify-db`).

## Key directories

| Path                          | Purpose                                              |
| ----------------------------- | ---------------------------------------------------- |
| `db/schema.ts`                | Drizzle tables: `spots`, `reviews`, `menu_items`     |
| `db/index.ts`                 | Drizzle client (auto-configured connection)          |
| `drizzle.config.ts`           | Points migrations output at `netlify/database/...`   |
| `netlify/database/migrations` | Generated schema migration + hand-written seed SQL   |
| `src/server/`                 | Server functions (`createServerFn`) — all DB access  |
| `src/routes/`                 | `index.tsx` (browse), `spots.$spotId.tsx` (detail), `submit.tsx` (add) |
| `src/components/`             | `SpotCard`, `StarRating`, `CategoryBadge`, `Header`  |
| `src/lib/spots.ts`            | Category metadata (colors/icons/labels) + formatters |

## Data model

- `spots` — a place. `category` is one of `"restaurant" | "park" | "spot"`
  (validated in code, not a DB enum). `price_level` is a free-text indicator
  (`"$"`…`"$$$$"` or `"Free"`).
- `reviews` — belongs to a spot; `rating` is an integer 1–5. Average rating and
  count are computed at query time (SQL aggregate in `listSpots`, in-memory in
  `getSpot`) — they are NOT stored on `spots`.
- `menu_items` — belongs to a spot; `price` is `numeric` and comes back from the
  driver as a **string** (format with `formatPrice`). Items are grouped by the
  `section` text field in the UI.

## Conventions

- **Server functions** use `.inputValidator(...)` (Zod) — note `.validator(...)`
  does not exist in TanStack Start. Reads are `GET`, mutations are `POST`.
- **Imports**: `@/*` alias maps to `src/*`. Files under `db/` are imported with a
  relative path and a `.js` extension (e.g. `../../db/index.js`) for ESM.
- **Category styling** is centralized in `src/lib/spots.ts` (`CATEGORY_META`):
  restaurants = clay red, parks = forest green, cool spots = amber. Pull colors
  and icons from there rather than hard-coding.
- **Design language**: warm "paper" palette, Fraunces (display serif) +
  Instrument Sans (body), loaded via Google Fonts in `__root.tsx`. Theme tokens
  are Tailwind `@theme` variables in `src/styles.css` (`bg-paper`, `text-ink`,
  `text-clay`, `border-line`, etc.).

## Migrations — important

- Change the schema in `db/schema.ts`, then run `npx drizzle-kit generate`.
- NEVER edit a migration that has already been applied; roll forward with a new
  one. NEVER run `drizzle-kit migrate`/`push` or apply SQL directly — Netlify
  applies migrations automatically at deploy time.
- Seed data lives in `netlify/database/migrations/20260704134500_seed_data.sql`
  (hand-written, applied after the generated schema migration). Its column names
  must stay in sync with `db/schema.ts`.

## Adding a feature

New page → add a file in `src/routes/`. Need data? Add a server function in
`src/server/`, call it from the route `loader` (reads) or via `useServerFn` +
`router.invalidate()` (mutations). Keep all SQL/Drizzle inside `src/server/`.
