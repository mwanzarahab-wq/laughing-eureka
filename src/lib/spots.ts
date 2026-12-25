import {
  UtensilsCrossed,
  Trees,
  Sparkles,
  BedDouble,
  Coffee,
  Landmark,
  Ticket,
  type LucideIcon,
} from "lucide-react";

export type Category =
  | "restaurant"
  | "park"
  | "spot"
  | "stay"
  | "cafe"
  | "culture"
  | "family";

export interface CategoryMeta {
  value: Category;
  label: string; // singular
  plural: string;
  blurb: string;
  color: string; // hex accent
  tint: string; // translucent background
  icon: LucideIcon;
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  restaurant: {
    value: "restaurant",
    label: "Restaurant",
    plural: "Restaurants",
    blurb: "Tables worth booking",
    color: "#bd4b2e",
    tint: "rgba(189, 75, 46, 0.12)",
    icon: UtensilsCrossed,
  },
  park: {
    value: "park",
    label: "Park",
    plural: "Parks",
    blurb: "Green space & trails",
    color: "#3d6b47",
    tint: "rgba(61, 107, 71, 0.12)",
    icon: Trees,
  },
  spot: {
    value: "spot",
    label: "Cool spot",
    plural: "Cool spots",
    blurb: "The offbeat & unexpected",
    color: "#b07d16",
    tint: "rgba(176, 125, 22, 0.14)",
    icon: Sparkles,
  },
  stay: {
    value: "stay",
    label: "Stay",
    plural: "Stays",
    blurb: "Lodges, resorts & hotels",
    color: "#2b5c7a",
    tint: "rgba(43, 92, 122, 0.12)",
    icon: BedDouble,
  },
  cafe: {
    value: "cafe",
    label: "Café",
    plural: "Cafes",
    blurb: "Coffee, cake & slow mornings",
    color: "#8a5a3a",
    tint: "rgba(138, 90, 58, 0.13)",
    icon: Coffee,
  },
  culture: {
    value: "culture",
    label: "Culture",
    plural: "Culture",
    blurb: "Galleries, museums & heritage",
    color: "#6b4a8a",
    tint: "rgba(107, 74, 138, 0.12)",
    icon: Landmark,
  },
  family: {
    value: "family",
    label: "Family fun",
    plural: "Family fun",
    blurb: "Days out for everyone",
    color: "#2f7d6b",
    tint: "rgba(47, 125, 107, 0.12)",
    icon: Ticket,
  },
};

export const CATEGORY_ORDER: Category[] = [
  "stay",
  "restaurant",
  "cafe",
  "park",
  "spot",
  "culture",
  "family",
];

export function categoryMeta(category: string): CategoryMeta {
  return CATEGORY_META[category as Category] ?? CATEGORY_META.spot;
}

export function formatRating(avg: number | null): string {
  return avg == null ? "New" : avg.toFixed(1);
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatPrice(price: string | number): string {
  const n = typeof price === "string" ? Number(price) : price;
  return currency.format(Number.isFinite(n) ? n : 0);
}
