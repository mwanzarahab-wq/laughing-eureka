import {
  createFileRoute,
  Link,
  notFound,
  useRouter,
} from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { ArrowLeft, MapPin, PenLine, Trash2 } from "lucide-react";
import { getSpot, createReview, deleteSpot } from "@/server/spots.functions";
import { SpotGallery } from "@/components/SpotGallery";
import { PhotoManager } from "@/components/PhotoManager";
import { FavoriteButton } from "@/components/FavoriteButton";
import { StarRating } from "@/components/StarRating";
import { CategoryBadge } from "@/components/CategoryBadge";
import { categoryMeta, formatPrice, formatRating } from "@/lib/spots";

export const Route = createFileRoute("/spots/$spotId")({
  loader: async ({ params }) => {
    const id = Number(params.spotId);
    if (!Number.isInteger(id) || id <= 0) throw notFound();
    const detail = await getSpot({ data: { id } });
    if (!detail) throw notFound();
    return detail;
  },
  component: SpotDetail,
});

function SpotDetail() {
  const router = useRouter();
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes("admin") ?? false;
  const removeSpot = useServerFn(deleteSpot);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const { spot, reviews, menu, photos, avgRating, reviewCount } =
    Route.useLoaderData();
  const meta = categoryMeta(spot.category);

  // Preserve menu section order as it arrives from the loader.
  const sections: { name: string; items: typeof menu }[] = [];
  for (const item of menu) {
    let group = sections.find((s) => s.name === item.section);
    if (!group) {
      group = { name: item.section, items: [] };
      sections.push(group);
    }
    group.items.push(item);
  }

  const priceLabel = /^\$/.test(spot.priceLevel)
    ? "Price level"
    : spot.priceLevel
      ? "Entry"
      : "Rates";

  return (
    <article className="mx-auto max-w-3xl pb-8">
      {/* Hero */}
      <div className="relative h-[330px] w-full overflow-hidden rounded-b-[36px]">
        {spot.imageUrl || photos.length > 0 ? (
          <SpotGallery
            key={spot.id}
            imageUrl={spot.imageUrl}
            name={spot.name}
            extraPhotos={photos.map((photo) => ({
              id: photo.id,
              url: photo.sourceUrl ?? `/api/photos/${photo.id}`,
            }))}
          />
        ) : (
          <div
            className="grid h-full w-full place-items-center"
            style={{ background: `linear-gradient(160deg, ${meta.tint}, ${meta.color})` }}
          >
            <meta.icon size={56} strokeWidth={1.2} className="text-white/80" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/20" />
        <Link
          to="/"
          aria-label="Back to all places"
          className="absolute left-5 grid h-10 w-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur"
          style={{ top: "calc(1rem + env(safe-area-inset-top, 0px))" }}
        >
          <ArrowLeft size={18} />
        </Link>
        <CategoryBadge category={spot.category} className="absolute bottom-4 left-5 bg-white/95" />
      </div>

      <div className="px-6 pt-5">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl font-medium text-ink">{spot.name}</h1>
          <FavoriteButton
            spotId={spot.id}
            showLabel
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-card px-3.5 py-2 text-sm font-medium text-ink"
          />
        </div>
        {spot.tagline && <p className="mt-1 text-sm text-ink-soft">{spot.tagline}</p>}
        <div className="mt-2 flex items-center gap-2 text-sm">
          {avgRating != null ? (
            <>
              <StarRating value={avgRating} size={16} />
              <span className="font-medium">{formatRating(avgRating)}</span>
              <span className="text-ink-soft">
                ({reviewCount} review{reviewCount === 1 ? "" : "s"})
              </span>
            </>
          ) : (
            <span className="text-ink-soft">No reviews yet. Be the first to rate it.</span>
          )}
        </div>

        {(spot.address || spot.neighborhood) && (
          <div className="mt-4 flex items-center justify-between gap-4 border-y border-line py-4">
            <div className="min-w-0">
              <p className="font-medium text-ink">{spot.neighborhood || "Location"}</p>
              {spot.address && <p className="text-xs text-ink-soft">{spot.address}</p>}
            </div>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-paper-soft">
              <MapPin size={20} strokeWidth={1.6} />
            </span>
          </div>
        )}

        <section className="mt-5">
          <SectionTitle>Highlights</SectionTitle>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-2xl bg-paper-soft px-3 py-1.5">{meta.label}</span>
            {spot.priceLevel && (
              <span className="rounded-2xl bg-paper-soft px-3 py-1.5">{spot.priceLevel}</span>
            )}
            {sections.length > 0 && (
              <span className="rounded-2xl bg-paper-soft px-3 py-1.5">Menu available</span>
            )}
          </div>
        </section>

        {spot.description && (
          <section className="mt-7 border-t border-line pt-5">
            <SectionTitle>About</SectionTitle>
            <p className="text-sm leading-relaxed text-ink/80">{spot.description}</p>
          </section>
        )}

        {sections.length > 0 && (
          <section className="mt-7 border-t border-line pt-5">
            <SectionTitle>Menu</SectionTitle>
            <div className="space-y-7">
              {sections.map((group) => (
                <div key={group.name}>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: meta.color }}>
                    {group.name}
                  </h3>
                  <ul className="divide-y divide-line">
                    {group.items.map((item) => (
                      <li key={item.id} className="flex items-baseline justify-between gap-4 py-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink">{item.name}</p>
                          {item.description && <p className="text-xs text-ink-soft">{item.description}</p>}
                        </div>
                        <span className="shrink-0 text-sm font-medium tabular-nums">{formatPrice(item.price)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-7 border-t border-line pt-5">
          <SectionTitle>Reviews ({reviewCount})</SectionTitle>
          {reviews.length === 0 ? (
            <p className="rounded-[28px] bg-paper-soft px-5 py-8 text-center text-sm text-ink-soft">
              No reviews yet. Be the first to share what you thought.
            </p>
          ) : (
            <ul className="space-y-3">
              {reviews.map((review) => (
                <li key={review.id} className="rounded-[28px] bg-paper-soft p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-sm font-medium text-white">
                        {review.author.charAt(0).toUpperCase()}
                      </span>
                      <span className="text-sm font-medium">{review.author}</span>
                    </div>
                    <StarRating value={review.rating} size={14} />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink/80">{review.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <PhotoManager spotId={spot.id} photos={photos} />

        {isAdmin && <section className="mt-7 border-t border-line pt-5">
          {deleteError && <p role="alert" className="mb-3 text-sm font-medium text-clay">{deleteError}</p>}
          <button
            type="button"
            disabled={deleting}
            onClick={async () => {
              if (!window.confirm(`Delete ${spot.name}? This also removes its reviews and menu.`)) return;
              setDeleting(true);
              setDeleteError(null);
              try {
                await removeSpot({ data: { id: spot.id } });
                await router.navigate({ to: "/" });
              } catch (err) {
                setDeleting(false);
                setDeleteError(err instanceof Error ? err.message : "Could not delete spot.");
              }
            }}
            className="inline-flex items-center gap-2 rounded-full border border-clay/40 px-4 py-2.5 text-sm font-medium text-clay disabled:opacity-60"
          >
            <Trash2 size={16} />
            {deleting ? "Deleting…" : "Delete spot"}
          </button>
        </section>}

        <div className="mt-7">
          <ReviewForm spotId={spot.id} accent={meta.color} />
        </div>
      </div>

      {/* Floating booking-style bar */}
      <div
        className="fixed inset-x-4 z-40 mx-auto flex h-16 max-w-md items-center justify-between rounded-full bg-[#222] pl-6 pr-2.5 text-white shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)]"
        style={{ bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
      >
        <div>
          <p className="text-[11px] text-[#aaa]">{priceLabel}</p>
          <p className="text-[17px] font-medium leading-tight">{spot.priceLevel || "On request"}</p>
        </div>
        <a href="#review" className="grid h-12 place-items-center rounded-full bg-white px-6 text-sm font-medium text-ink">
          Write a review
        </a>
      </div>
    </article>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 text-[15px] font-medium text-ink">{children}</h2>;
}

function ReviewForm({ spotId, accent }: { spotId: number; accent: string }) {
  const router = useRouter();
  const submit = useServerFn(createReview);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [author, setAuthor] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (rating < 1) return setError("Pick a star rating.");
    if (!author.trim()) return setError("Add your name.");
    if (!comment.trim()) return setError("Write a few words.");

    setStatus("saving");
    try {
      await submit({
        data: { spotId, author: author.trim(), rating, comment: comment.trim() },
      });
      setStatus("done");
      setAuthor("");
      setComment("");
      setRating(0);
      await router.invalidate();
      setTimeout(() => setStatus("idle"), 2500);
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Could not save review.");
    }
  };

  const shown = hover || rating;

  return (
    <form
      onSubmit={onSubmit}
      id="review"
      className="scroll-mt-6 rounded-[28px] bg-paper-soft p-6"
    >
      <div className="mb-4 flex items-center gap-2">
        <PenLine size={18} style={{ color: accent }} />
        <h3 className="font-display text-xl font-semibold text-ink">
          Leave a review
        </h3>
      </div>

      <label className="mb-1.5 block text-sm font-semibold text-ink">
        Your rating
      </label>
      <div className="mb-4 flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            onMouseEnter={() => setHover(n)}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            className="text-2xl leading-none transition-transform hover:scale-110"
            style={{ color: n <= shown ? "#e0a92e" : "#d8cbb4" }}
          >
            ★
          </button>
        ))}
      </div>

      <label className="mb-1.5 block text-sm font-semibold text-ink">
        Name
      </label>
      <input
        value={author}
        onChange={(e) => setAuthor(e.target.value)}
        maxLength={80}
        placeholder="Your name"
        className="mb-4 w-full rounded-3xl bg-white px-5 py-3.5 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ink"
      />

      <label className="mb-1.5 block text-sm font-semibold text-ink">
        Your review
      </label>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={1000}
        rows={4}
        placeholder="What made it worth the trip?"
        className="mb-4 w-full resize-y rounded-3xl bg-white px-5 py-3.5 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ink"
      />

      {error && (
        <p className="mb-3 rounded-lg bg-clay/10 px-3 py-2 text-sm font-medium text-clay">
          {error}
        </p>
      )}
      {status === "done" && (
        <p className="mb-3 rounded-lg bg-forest/10 px-3 py-2 text-sm font-medium text-forest">
          Thanks — your review is posted.
        </p>
      )}

      <button
        type="submit"
        disabled={status === "saving"}
        className="w-full rounded-full px-5 py-3 text-sm font-semibold text-paper transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        style={{ backgroundColor: "#111" }}
      >
        {status === "saving" ? "Posting…" : "Post review"}
      </button>
    </form>
  );
}
