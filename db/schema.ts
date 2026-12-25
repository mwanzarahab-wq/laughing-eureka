import {
  pgTable,
  serial,
  text,
  integer,
  numeric,
  timestamp,
} from "drizzle-orm/pg-core";

// A place worth visiting: a restaurant, a park, or an offbeat "cool spot".
export const spots = pgTable("spots", {
  id: serial().primaryKey(),
  name: text().notNull(),
  // one of: "restaurant" | "park" | "spot"
  category: text().notNull(),
  tagline: text().notNull().default(""),
  description: text().notNull().default(""),
  address: text().notNull().default(""),
  neighborhood: text().notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  // relative cost indicator, e.g. "$", "$$", "$$$", "$$$$" (or "Free" for parks)
  priceLevel: text("price_level").notNull().default("$$"),
  createdAt: timestamp("created_at").defaultNow(),
});

// A customer review with a 1–5 star rating.
export const reviews = pgTable("reviews", {
  id: serial().primaryKey(),
  spotId: integer("spot_id")
    .notNull()
    .references(() => spots.id),
  author: text().notNull(),
  rating: integer().notNull(),
  comment: text().notNull().default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

// A priced menu item belonging to a spot (mostly restaurants, but a park
// kiosk or a viewpoint cafe can have them too).
export const menuItems = pgTable("menu_items", {
  id: serial().primaryKey(),
  spotId: integer("spot_id")
    .notNull()
    .references(() => spots.id),
  // grouping header, e.g. "Small plates", "Mains", "Drinks"
  section: text().notNull().default("Menu"),
  name: text().notNull(),
  description: text().notNull().default(""),
  price: numeric({ precision: 8, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const spotPhotos = pgTable("spot_photos", {
  id: serial().primaryKey(),
  spotId: integer("spot_id")
    .notNull()
    .references(() => spots.id),
  storageKey: text("storage_key").unique(),
  sourceUrl: text("source_url"),
  contentType: text("content_type").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});
