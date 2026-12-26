import { createServerFn } from "@tanstack/react-start";
import { getUser } from "@netlify/identity";
import { z } from "zod";
import { getStore } from "@netlify/blobs";
import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { spots, reviews, menuItems, spotPhotos } from "../../db/schema.js";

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

async function requireAdmin() {
  const user = await getUser();
  if (!user) throw new Error("Sign in to use admin controls.");
  if (!user.roles?.includes("admin")) {
    throw new Error("Administrator access required.");
  }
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

    const photos = await db
      .select()
      .from(spotPhotos)
      .where(eq(spotPhotos.spotId, data.id))
      .orderBy(asc(spotPhotos.id));

    const reviewCount = spotReviews.length;
    const avgRating = reviewCount
      ? spotReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
      : null;

    return { spot, reviews: spotReviews, menu, photos, avgRating, reviewCount };
  });

/** Content overview for administrators. */
export const getAdminDashboard = createServerFn({ method: "GET" }).handler(
  async () => {
    await requireAdmin();
    const allSpots = await db
      .select({
        id: spots.id,
        name: spots.name,
        category: spots.category,
        neighborhood: spots.neighborhood,
      })
      .from(spots)
      .orderBy(asc(spots.name));
    const photos = await db
      .select({
        id: spotPhotos.id,
        spotId: spotPhotos.spotId,
        sourceUrl: spotPhotos.sourceUrl,
      })
      .from(spotPhotos)
      .orderBy(asc(spotPhotos.spotId), asc(spotPhotos.id));
    const allReviews = await db
      .select({
        id: reviews.id,
        spotId: reviews.spotId,
        spotName: spots.name,
        author: reviews.author,
        rating: reviews.rating,
        comment: reviews.comment,
      })
      .from(reviews)
      .innerJoin(spots, eq(reviews.spotId, spots.id))
      .orderBy(desc(reviews.createdAt), desc(reviews.id));

    return { spots: allSpots, photos, reviews: allReviews };
  },
);

const PHOTO_CONTENT_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;

const PhotoSchema = z.object({
  spotId: z.number().int().positive(),
  contentType: z.enum(PHOTO_CONTENT_TYPES),
  dataUrl: z.string().min(1).max(4_200_000),
});

/** Store an uploaded image for a spot. */
export const addSpotPhoto = createServerFn({ method: "POST" })
  .inputValidator(PhotoSchema)
  .handler(async ({ data }) => {
    const [spot] = await db
      .select({ id: spots.id, imageUrl: spots.imageUrl })
      .from(spots)
      .where(eq(spots.id, data.spotId))
      .limit(1);
    if (!spot) throw new Error("Spot not found.");

    const match = data.dataUrl.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/]+=*)$/);
    if (!match || match[1] !== data.contentType) {
      throw new Error("Choose a valid JPEG, PNG, WebP, or GIF photo.");
    }

    const bytes = Buffer.from(match[2], "base64");
    if (
      bytes.length === 0 ||
      bytes.length > MAX_PHOTO_BYTES ||
      bytes.toString("base64") !== match[2]
    ) {
      throw new Error("Photos must be smaller than 3 MB.");
    }
    if (!hasImageSignature(bytes, data.contentType)) {
      throw new Error("The selected file does not match its image type.");
    }

    const storageKey = `spots/${data.spotId}/${randomUUID()}`;
    const store = getStore("spot-photos");
    await store.set(storageKey, new Blob([new Uint8Array(bytes)], { type: data.contentType }), {
      metadata: { contentType: data.contentType },
    });

    try {
      const [photo] = await db
        .insert(spotPhotos)
        .values({
          spotId: data.spotId,
          storageKey,
          contentType: data.contentType,
        })
        .returning();
      if (!spot.imageUrl) {
        await db
          .update(spots)
          .set({ imageUrl: `/api/photos/${photo.id}` })
          .where(eq(spots.id, data.spotId));
      }
      return photo;
    } catch (error) {
      await store.delete(storageKey);
      throw error;
    }
  });

function hasImageSignature(bytes: Buffer, contentType: (typeof PHOTO_CONTENT_TYPES)[number]) {
  if (contentType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (contentType === "image/png") {
    return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  if (contentType === "image/webp") {
    return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  }
  return bytes.toString("ascii", 0, 6) === "GIF87a" || bytes.toString("ascii", 0, 6) === "GIF89a";
}

/** Remove a photo from a spot. */
export const deleteSpotPhoto = createServerFn({ method: "POST" })
  .inputValidator(z.object({ spotId: z.number().int().positive(), photoId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const [photo] = await db
      .select()
      .from(spotPhotos)
      .where(and(eq(spotPhotos.id, data.photoId), eq(spotPhotos.spotId, data.spotId)))
      .limit(1);
    if (!photo) throw new Error("Photo not found.");

    const [spot] = await db
      .select({ imageUrl: spots.imageUrl })
      .from(spots)
      .where(eq(spots.id, data.spotId))
      .limit(1);
    if (!spot) throw new Error("Spot not found.");

    const nextPhotos = await db
      .select({ id: spotPhotos.id, sourceUrl: spotPhotos.sourceUrl })
      .from(spotPhotos)
      .where(and(eq(spotPhotos.spotId, data.spotId), sql`${spotPhotos.id} <> ${photo.id}`))
      .orderBy(asc(spotPhotos.id))
      .limit(1);

    const currentPhotoUrl = photo.sourceUrl ?? `/api/photos/${photo.id}`;
    if (spot.imageUrl === currentPhotoUrl) {
      const nextPhoto = nextPhotos[0];
      await db
        .update(spots)
        .set({ imageUrl: nextPhoto?.sourceUrl ?? (nextPhoto ? `/api/photos/${nextPhoto.id}` : "") })
        .where(eq(spots.id, data.spotId));
    }

    await db.delete(spotPhotos).where(eq(spotPhotos.id, photo.id));
    if (photo.storageKey) await getStore("spot-photos").delete(photo.storageKey);
  });

/** Delete a spot and its reviews, menu items, and uploaded photos. */
export const deleteSpot = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const photoRows = await db
      .select({ storageKey: spotPhotos.storageKey })
      .from(spotPhotos)
      .where(eq(spotPhotos.spotId, data.id));
    const [spot] = await db
      .select({ id: spots.id })
      .from(spots)
      .where(eq(spots.id, data.id))
      .limit(1);
    if (!spot) throw new Error("Spot not found.");

    await db.delete(reviews).where(eq(reviews.spotId, data.id));
    await db.delete(menuItems).where(eq(menuItems.spotId, data.id));
    await db.delete(spotPhotos).where(eq(spotPhotos.spotId, data.id));
    await db.delete(spots).where(eq(spots.id, data.id));

    const storageKeys = photoRows
      .map(({ storageKey }) => storageKey)
      .filter((storageKey): storageKey is string => storageKey !== null);
    if (storageKeys.length) {
      const store = getStore("spot-photos");
      await Promise.all(storageKeys.map((storageKey) => store.delete(storageKey)));
    }
  });

/** Remove a review as an administrator. */
export const deleteReview = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    await requireAdmin();
    const [review] = await db
      .delete(reviews)
      .where(eq(reviews.id, data.id))
      .returning({ id: reviews.id });
    if (!review) throw new Error("Review not found.");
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

    await db.insert(spotPhotos).values({
      spotId: spot.id,
      sourceUrl: spot.imageUrl,
      contentType: "image/jpeg",
    });

    return spot;
  });
