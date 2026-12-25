import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { SpotCard, type SpotSummary } from "@/components/SpotCard";
import { listSpots } from "@/server/spots.functions";
import { useFavorites } from "@/lib/favorites";

export const Route = createFileRoute("/favorites")({
  loader: async () => {
    const spots = await listSpots({ data: {} });
    return { spots };
  },
  component: Favorites,
});

function Favorites() {
  const { spots } = Route.useLoaderData();
  const { favoriteIds, error } = useFavorites();
  const savedSpots = spots.filter((spot) => favoriteIds.includes(spot.id));

  return (
    <section className="mx-auto max-w-5xl px-6 pb-8 pt-12">
      <div className="mb-6 flex items-center gap-3">
        <Heart size={22} className="text-clay" />
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            Saved places
          </h1>
          <p className="text-sm text-ink-soft">
            Your favorites, saved on this device.
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm font-medium text-clay">
          {error}
        </p>
      )}

      {savedSpots.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {savedSpots.map((spot, index) => (
            <SpotCard key={spot.id} spot={spot as SpotSummary} index={index} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line bg-card/60 px-6 py-16 text-center">
          <p className="font-display text-xl font-semibold text-ink">
            No saved places yet
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
            Tap the heart on a place to keep it here for later.
          </p>
          <Link
            to="/"
            className="mt-5 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
          >
            Explore places
          </Link>
        </div>
      )}
    </section>
  );
}
