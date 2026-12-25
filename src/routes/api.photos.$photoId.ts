import { getStore } from "@netlify/blobs";
import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { spotPhotos } from "../../db/schema.js";

export const Route = createFileRoute("/api/photos/$photoId")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const photoId = Number(params.photoId);
        if (!Number.isInteger(photoId) || photoId <= 0) {
          return new Response("Photo not found.", { status: 404 });
        }

        const [photo] = await db
          .select()
          .from(spotPhotos)
          .where(eq(spotPhotos.id, photoId))
          .limit(1);
        if (!photo) return new Response("Photo not found.", { status: 404 });
        if (!photo.storageKey) return new Response("Photo not found.", { status: 404 });

        const image = await getStore("spot-photos").get(photo.storageKey, {
          type: "arrayBuffer",
        });
        if (!image) return new Response("Photo not found.", { status: 404 });

        return new Response(image, {
          headers: {
            "Cache-Control": "public, max-age=86400",
            "Content-Type": photo.contentType,
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
