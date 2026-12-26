# Funn

A field guide to the places worth your afternoon. **Funn** helps you discover
restaurants, parks, and offbeat "cool spots" — each one rated and reviewed by
people who actually went, with menus and prices where they apply.

## Features

- **Browse & discover** — a warm, editorial grid of places you can filter by
  category (restaurants, parks, cool spots) and search by keyword.
- **Save favorites** — keep a personal list of places saved on your device.
- **Ratings & reviews** — every spot shows an aggregated star rating and review
  count; visitors can leave their own 1–5 star review.
- **Menus & prices** — restaurants (and any spot that wants one) list priced
  menu items grouped into sections.
- **Add a spot** — a submission form lets anyone put a new place on the map,
  optionally with a starter menu.
- **Manage spots and photos** — choose photos and explicitly save them with
  progress and confirmation. Administrators can moderate spots, reviews, and
  photos from the admin dashboard. Photos are stored in Netlify Blobs.
- **Member profiles** — signed-in members can view their account and saved
  places. Favorites remain saved on the current device.

## Tech Stack

| Layer      | Technology                                  |
| ---------- | ------------------------------------------- |
| Framework  | TanStack Start (React 19, TanStack Router)  |
| Build      | Vite 7                                      |
| Styling    | Tailwind CSS 4                              |
| Icons      | lucide-react                                |
| Data       | Netlify Database (Postgres) via Drizzle ORM |
| Validation | Zod                                         |
| Hosting    | Netlify                                     |

Server-side data access runs through TanStack Start **server functions**
(`src/server/spots.functions.ts`), which route loaders and form submissions call.
Persistence uses **Netlify Database** with Drizzle; the schema lives in
`db/schema.ts` and migrations are generated into `netlify/database/migrations/`.

## Running locally

```bash
npm install
netlify dev --port 8889
```

The Netlify dev server emulates the platform (including the database connection)
locally. On first connection the database is provisioned automatically and the
migrations in `netlify/database/migrations/` — including the seed data — are
applied.

To change the database schema, edit `db/schema.ts` and generate a migration:

```bash
npx drizzle-kit generate
```

Never apply migrations manually; Netlify applies them automatically during
deploys.

### Administrator access

The admin dashboard is available at `/admin`. It requires a signed-in Netlify
Identity user with the `admin` application role; assign that role to trusted
accounts in the Netlify Identity user settings. Role checks also run inside the
server functions that delete spots, reviews, and photos, so hiding admin
controls in the interface is not the only authorization layer. Photo uploads
and spot submissions remain available under the existing public workflows.

## Project layout

```
db/                      Drizzle schema + client
netlify/database/        Generated migrations + seed data
src/
  components/            Reusable UI (SpotCard, StarRating, Header, …)
  lib/spots.ts           Category metadata & formatting helpers
  routes/                File-based routes (home, spot detail, submit)
  server/                Server functions (DB access, mutations)
```
