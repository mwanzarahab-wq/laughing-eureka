import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { categoryMeta, formatRating } from "@/lib/spots";
import { FavoriteButton } from "@/components/FavoriteButton";

export interface SpotSummary {
  id: number;
  name: string;
  category: string;
  tagline: string;
  neighborhood: string;
  imageUrl: string;
  priceLevel: string;
  avgRating: number | null;
  reviewCount: number;
}

export function SpotCard({ spot, index = 0 }: { spot: SpotSummary; index?: number }) {
  const meta = categoryMeta(spot.category);
  return (
    <article
      className="rise group relative rounded-[28px] bg-card shadow-[0_8px_24px_-16px_rgba(0,0,0,0.35)] transition-transform duration-300 hover:-translate-y-1 focus-within:-translate-y-1"
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      <Link
        to="/spots/$spotId"
        params={{ spotId: String(spot.id) }}
        className="block rounded-[28px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
      >
        <div className="spot-card-media relative h-52 overflow-hidden rounded-[28px]">
          {spot.imageUrl ? (
            <img
              src={spot.imageUrl}
              alt={spot.name}
              loading="lazy"
              className="spot-card-image h-full w-full object-cover"
            />
          ) : (
            <div
              className="grid h-full w-full place-items-center"
              style={{
                background: `linear-gradient(160deg, ${meta.tint}, ${meta.color})`,
              }}
            >
              <meta.icon size={40} strokeWidth={1.4} className="text-white/80" />
            </div>
          )}
        </div>
        <div className="px-4 pb-4 pt-3.5">
          <div className="flex items-center justify-between gap-2 text-[15px] font-medium text-ink">
            <h3 className="truncate">{spot.name}</h3>
            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-normal">
              {spot.avgRating != null ? (
                <>
                  <Star size={15} fill="currentColor" strokeWidth={0} />
                  {formatRating(spot.avgRating)} ({spot.reviewCount})
                </>
              ) : (
                "New"
              )}
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-soft">
            {meta.label} • {spot.neighborhood}
          </p>
          <p className="mt-1 truncate text-sm font-medium text-ink">
            {spot.priceLevel ? `${spot.priceLevel} ` : ""}
            <span className="font-normal text-ink-soft">
              {spot.priceLevel ? "• " : ""}
              {spot.tagline}
            </span>
          </p>
        </div>
      </Link>
      <FavoriteButton
        spotId={spot.id}
        className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur transition-transform hover:scale-105"
      />
    </article>
  );
}
