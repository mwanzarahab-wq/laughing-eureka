import { Heart } from "lucide-react";
import { useFavorites } from "@/lib/favorites";

export function FavoriteButton({
  spotId,
  className = "",
  showLabel = false,
}: {
  spotId: number;
  className?: string;
  showLabel?: boolean;
}) {
  const { favoriteIds, toggleFavorite, error } = useFavorites();
  const isFavorite = favoriteIds.includes(spotId);
  const label = isFavorite ? "Remove from saved places" : "Save place";

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-pressed={isFavorite}
        onClick={() => toggleFavorite(spotId)}
        className={`favorite-button ${className}`}
      >
        <span className="favorite-icon-stack" aria-hidden="true">
          <Heart className={`favorite-icon ${isFavorite ? "favorite-icon-hidden" : ""}`} size={18} />
          <Heart className={`favorite-icon favorite-icon-filled ${isFavorite ? "favorite-icon-visible" : ""}`} size={18} fill="currentColor" />
        </span>
        {showLabel && <span>{isFavorite ? "Saved" : "Save place"}</span>}
      </button>
      {error && (
        <span role="alert" className="sr-only">
          {error}
        </span>
      )}
    </>
  );
}
