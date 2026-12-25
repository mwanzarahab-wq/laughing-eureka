import { categoryMeta } from "@/lib/spots";

interface CategoryBadgeProps {
  category: string;
  className?: string;
}

/** Small pill showing the spot's category with its accent color + icon. */
export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const meta = categoryMeta(category);
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ${className ?? ""}`}
      style={{ backgroundColor: meta.tint, color: meta.color }}
    >
      <Icon size={13} strokeWidth={2} />
      {meta.label}
    </span>
  );
}
