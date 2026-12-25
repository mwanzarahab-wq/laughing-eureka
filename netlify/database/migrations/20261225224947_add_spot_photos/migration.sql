CREATE TABLE "spot_photos" (
	"id" serial PRIMARY KEY,
	"spot_id" integer NOT NULL,
	"storage_key" text UNIQUE,
	"source_url" text,
	"content_type" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "spot_photos" ADD CONSTRAINT "spot_photos_spot_id_spots_id_fkey" FOREIGN KEY ("spot_id") REFERENCES "spots"("id");
--> statement-breakpoint
INSERT INTO "spot_photos" ("spot_id", "source_url", "content_type")
SELECT "id", "image_url", 'image/jpeg'
FROM "spots"
WHERE "image_url" <> '';
--> statement-breakpoint
WITH galleries(slug, photo_count) AS (
	VALUES
		('bojangles', 2),
		('cappello-lusaka', 4),
		('cargo88-hotel', 4),
		('chilenje-house', 4),
		('ciela-resort-spa', 3),
		('coffee-berry', 3),
		('cremosa-zambia', 5),
		('cubana-lusaka', 3),
		('kabwata-cultural-village', 6),
		('kampamba-bush-camp', 3),
		('kukaya-lodge', 5),
		('lechwe-trust-art-gallery', 4),
		('lusaka-national-park', 4),
		('meraki', 2),
		('munda-wanga', 5),
		('nkamba-bay-lodge', 6),
		('prime-venue', 4),
		('radisson-blu-resort-mosi-oa-tunya', 6),
		('sakae-paradise-resort', 5),
		('tazara-memorial-park', 6),
		('unji-resort', 2),
		('whispers-bush-resort', 3),
		('white-arcades', 2),
		('wild-dogs-nature-safaris-lodge', 3),
		('wiseapple-cafe', 5),
		('zambezi-grande', 5)
)
INSERT INTO "spot_photos" ("spot_id", "source_url", "content_type")
SELECT
	"spots"."id",
	'/images/spots/' || "galleries"."slug" || '-' || "photo_numbers"."photo_number" || '.jpg',
	'image/jpeg'
FROM "galleries"
JOIN "spots" ON "spots"."image_url" = '/images/spots/' || "galleries"."slug" || '.jpg'
CROSS JOIN LATERAL generate_series(1, "galleries"."photo_count") AS "photo_numbers"("photo_number");