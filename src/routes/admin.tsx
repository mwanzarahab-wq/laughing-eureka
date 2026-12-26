import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { LoaderCircle, MessageSquare, Trash2, MapPin } from "lucide-react";
import { getServerUser } from "@/server/auth.functions";
import {
  deleteReview,
  deleteSpot,
  deleteSpotPhoto,
  getAdminDashboard,
} from "@/server/spots.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin dashboard — Funn" }] }),
  loader: async () => {
    const user = await getServerUser();
    const dashboard = user?.roles.includes("admin")
      ? await getAdminDashboard()
      : null;
    return { user, dashboard };
  },
  component: Admin,
});

function Admin() {
  const router = useRouter();
  const { user, dashboard } = Route.useLoaderData();
  const removeSpot = useServerFn(deleteSpot);
  const removePhoto = useServerFn(deleteSpotPhoto);
  const removeReview = useServerFn(deleteReview);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const perform = async (
    key: string,
    confirmation: string,
    action: () => Promise<unknown>,
  ) => {
    if (!window.confirm(confirmation)) return;
    setBusy(key);
    setError(null);
    try {
      await action();
      await router.invalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "The admin action failed.");
    } finally {
      setBusy(null);
    }
  };

  if (!user) {
    return (
      <section className="mx-auto max-w-lg px-6 pb-8 pt-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-ink">Admin dashboard</h1>
        <p className="mt-3 text-sm text-ink-soft">Sign in with an administrator account to continue.</p>
        <Link to="/login" className="mt-6 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white">Sign in</Link>
      </section>
    );
  }

  if (!dashboard) {
    return (
      <section className="mx-auto max-w-lg px-6 pb-8 pt-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-ink">Admin dashboard</h1>
        <p className="mt-3 text-sm text-ink-soft">Your account does not have administrator access.</p>
        <Link to="/profile" className="mt-6 inline-flex rounded-full border border-line px-5 py-3 text-sm font-semibold text-ink">Back to profile</Link>
      </section>
    );
  }

  const { spots, photos, reviews } = dashboard;

  return (
    <section className="mx-auto max-w-5xl px-6 pb-12 pt-12">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">Funn</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Admin dashboard</h1>
        <p className="mt-2 text-sm text-ink-soft">Moderate places, photos, and community reviews.</p>
      </div>

      {error && <p role="alert" className="mb-5 rounded-xl bg-clay/10 px-4 py-3 text-sm font-medium text-clay">{error}</p>}

      <section className="mb-9">
        <div className="mb-3 flex items-center gap-2">
          <MapPin size={18} className="text-forest" />
          <h2 className="font-display text-xl font-semibold text-ink">Places ({spots.length})</h2>
        </div>
        <ul className="divide-y divide-line rounded-2xl border border-line bg-card px-4">
          {spots.map((spot) => {
            const spotPhotos = photos.filter((photo) => photo.spotId === spot.id);
            return (
              <li key={spot.id} className="py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link to="/spots/$spotId" params={{ spotId: String(spot.id) }} className="font-medium text-ink underline">{spot.name}</Link>
                    <p className="mt-1 text-xs text-ink-soft">{spot.category}{spot.neighborhood ? ` · ${spot.neighborhood}` : ""}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void perform(`spot-${spot.id}`, `Delete ${spot.name} and its reviews, menu, and photos?`, () => removeSpot({ data: { id: spot.id } }))}
                    className="inline-flex items-center gap-1.5 rounded-full border border-clay/40 px-3 py-2 text-xs font-medium text-clay disabled:opacity-60"
                  >
                    <Trash2 size={14} /> {busy === `spot-${spot.id}` ? "Deleting…" : "Delete place"}
                  </button>
                </div>
                {spotPhotos.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {spotPhotos.map((photo) => (
                      <li key={photo.id} className="relative h-20 w-24 overflow-hidden rounded-xl bg-paper-soft">
                        <img src={photo.sourceUrl ?? `/api/photos/${photo.id}`} alt={`${spot.name} photo`} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          aria-label={`Delete photo from ${spot.name}`}
                          disabled={busy !== null}
                          onClick={() => void perform(`photo-${photo.id}`, "Permanently delete this photo?", () => removePhoto({ data: { spotId: spot.id, photoId: photo.id } }))}
                          className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-black/70 text-white disabled:opacity-60"
                        >
                          <Trash2 size={13} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <MessageSquare size={18} className="text-clay" />
          <h2 className="font-display text-xl font-semibold text-ink">Reviews ({reviews.length})</h2>
        </div>
        {reviews.length ? (
          <ul className="space-y-3">
            {reviews.map((review) => (
              <li key={review.id} className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-card p-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{review.author} · {review.rating}/5</p>
                  <Link to="/spots/$spotId" params={{ spotId: String(review.spotId) }} className="text-xs text-ink-soft underline">{review.spotName}</Link>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-ink/80">{review.comment}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete review by ${review.author}`}
                  disabled={busy !== null}
                  onClick={() => void perform(`review-${review.id}`, `Delete this review by ${review.author}?`, () => removeReview({ data: { id: review.id } }))}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-clay/40 text-clay disabled:opacity-60"
                >
                  {busy === `review-${review.id}` ? <LoaderCircle size={15} className="animate-spin" /> : <Trash2 size={15} />}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-line px-5 py-8 text-center text-sm text-ink-soft">No reviews to moderate.</p>
        )}
      </section>
    </section>
  );
}
