import { Star } from "lucide-react";

interface StarRatingProps {
  value: number | null;
  /** star size in px */
  size?: number;
  className?: string;
}

/** Read-only star display supporting fractional fills. */
export function StarRating({ value, size = 16, className }: StarRatingProps) {
  const rating = value ?? 0;
  return (
    <div
      className={`inline-flex items-center gap-0.5 ${className ?? ""}`}
      role="img"
      aria-label={value == null ? "No ratings yet" : `${value.toFixed(1)} out of 5 stars`}
    >
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <span
            key={i}
            className="relative inline-block"
            style={{ width: size, height: size }}
          >
            <Star
              size={size}
              className="absolute inset-0 text-ink/20"
              strokeWidth={1.5}
            />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${fill * 100}%` }}
            >
              <Star
                size={size}
                className="text-amber-500"
                fill="currentColor"
                strokeWidth={1.5}
                style={{ color: "#e0a92e" }}
              />
            </span>
          </span>
        );
      })}
    </div>
  );
}
