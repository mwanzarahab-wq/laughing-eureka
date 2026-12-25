import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { spots, reviews, menuItems } from "../../db/schema.js";

export const CATEGORIES = ["stay", "restaurant", "cafe", "park", "spot", "culture", "family"] as const;
export type Category = (typeof CATEGORIES)[number];

// Shared helper: aggregate rating columns for a spot query.
const ratingCols = {
  avgRating: sql<string | null>`avg(${reviews.rating})`,
  reviewCount: sql<string>`count(${reviews.id})`,
};

function normalizeRating(row: {
  avgRating: string | null;
  reviewCount: string;
}) {
  const reviewCount = Number(row.reviewCount ?? 0);
  const avgRating = row.avgRating == null ? null : Number(row.avgRating);
  return { avgRating, reviewCount };
}

/** List spots for the browse view, optionally filtered by category/search. */
export const listSpots = createServerFn({ method: "GET" })
  .inputValidator(
    (data?: { category?: string; search?: string }) => data ?? {},
  )
  .handler(async ({ data }) => {
    const conditions = [];
    if (data.category && CATEGORIES.includes(data.category as Category)) {
      conditions.push(eq(spots.category, data.category));
    }
    const term = data.search?.trim();
    if (term) {
      const like = `%${term}%`;
      conditions.push(
        or(
          ilike(spots.name, like),
          ilike(spots.tagline, like),
          ilike(spots.neighborhood, like),
          ilike(spots.description, like),
        ),
      );
    }

    const rows = await db
      .select({
        id: spots.id,
        name: spots.name,
        category: spots.category,
        tagline: spots.tagline,
        neighborhood: spots.neighborhood,
        imageUrl: spots.imageUrl,
        priceLevel: spots.priceLevel,
        ...ratingCols,
      })
      .from(spots)
      .leftJoin(reviews, eq(reviews.spotId, spots.id))
      .where(conditions.length ? and(...conditions) : undefined)
      .groupBy(spots.id)
      .orderBy(desc(spots.createdAt));

    return rows.map((row) => {
      const { avgRating, reviewCount, ...rest } = row;
      return { ...rest, ...normalizeRating({ avgRating, reviewCount }) };
    });
  });

/** Full detail for a single spot: fields, aggregated rating, menu, reviews. */
export const getSpot = createServerFn({ method: "GET" })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    const [spot] = await db
      .select()
      .from(spots)
      .where(eq(spots.id, data.id))
      .limit(1);

    if (!spot) return null;

    const spotReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.spotId, data.id))
      .orderBy(desc(reviews.createdAt), desc(reviews.id));

    const menu = await db
      .select()
      .from(menuItems)
      .where(eq(menuItems.spotId, data.id))
      .orderBy(asc(menuItems.section), asc(menuItems.id));

    const reviewCount = spotReviews.length;
    const avgRating = reviewCount
      ? spotReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
      : null;

    return { spot, reviews: spotReviews, menu, avgRating, reviewCount };
  });

const ReviewSchema = z.object({
  spotId: z.number().int().positive(),
  author: z.string().trim().min(1, "Please add your name").max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1, "Please write a few words").max(1000),
});

/** Record a customer review for a spot. */
export const createReview = createServerFn({ method: "POST" })
  .inputValidator(ReviewSchema)
  .handler(async ({ data }) => {
    const [review] = await db
      .insert(reviews)
      .values({
        spotId: data.spotId,
        author: data.author,
        rating: data.rating,
        comment: data.comment,
      })
      .returning();
    return review;
  });

const MenuItemSchema = z.object({
  section: z.string().trim().min(1).max(60),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(300).optional().default(""),
  price: z.number().nonnegative().max(100000),
});

const SpotSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  category: z.enum(CATEGORIES),
  tagline: z.string().trim().max(140).optional().default(""),
  description: z.string().trim().max(2000).optional().default(""),
  address: z.string().trim().max(200).optional().default(""),
  neighborhood: z.string().trim().max(120).optional().default(""),
  imageUrl: z.string().trim().max(500).optional().default(""),
  priceLevel: z.string().trim().max(12).optional().default("$$"),
  menu: z.array(MenuItemSchema).max(40).optional().default([]),
});

/** Add a brand new spot (with an optional starter menu). */
export const createSpot = createServerFn({ method: "POST" })
  .inputValidator(SpotSchema)
  .handler(async ({ data }) => {
    const fallbackImage = `https://picsum.photos/seed/spot-${encodeURIComponent(
      data.name.toLowerCase().replace(/\s+/g, "-"),
    )}/1200/900`;

    const [spot] = await db
      .insert(spots)
      .values({
        name: data.name,
        category: data.category,
        tagline: data.tagline,
        description: data.description,
        address: data.address,
        neighborhood: data.neighborhood,
        imageUrl: data.imageUrl || fallbackImage,
        priceLevel: data.priceLevel,
      })
      .returning();

    if (data.menu.length) {
      await db.insert(menuItems).values(
        data.menu.map((item) => ({
          spotId: spot.id,
          section: item.section,
          name: item.name,
          description: item.description,
          price: item.price.toFixed(2),
        })),
      );
    }

    return spot;
  });
