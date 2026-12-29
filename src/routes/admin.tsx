import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  ArrowUpRight,
  Camera,
  Compass,
  LoaderCircle,
  MapPin,
  MessageSquare,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
  type LucideIcon,
} from "lucide-react";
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
  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : null;
  const categoryCounts = spots.reduce<Record<string, number>>((counts, spot) => {
    counts[spot.category] = (counts[spot.category] ?? 0) + 1;
    return counts;
  }, {});
  const mostPopularCategory = Object.entries(categoryCounts).sort(
    ([, a], [, b]) => b - a,
  )[0]?.[0];

  return (
    <section className="mx-auto max-w-6xl px-5 pb-32 pt-8 sm:px-8 sm:pt-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink-soft">
            <ShieldCheck size={14} className="text-forest" />
            FUNN · ADMIN WORKSPACE
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            The good places, <span className="text-ink-soft">kept good.</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-soft sm:text-base">
            A little overview of what the community is discovering and sharing.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-card px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/30"
          >
            <Compass size={16} /> Explore Funn
          </Link>
          <Link
            to="/submit"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
          >
            <Plus size={16} /> Add a place
          </Link>
        </div>
      </header>

      {error && <p role="alert" className="mb-5 rounded-xl bg-clay/10 px-4 py-3 text-sm font-medium text-clay">{error}</p>}

      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard icon={MapPin} label="Places on the map" value={spots.length} detail="Curated local finds" />
        <MetricCard icon={Camera} label="Community photos" value={photos.length} detail="Real moments, shared" />
        <MetricCard icon={MessageSquare} label="Reviews" value={reviews.length} detail="Voices from the community" />
        <MetricCard
          icon={Star}
          label="Average rating"
          value={averageRating == null ? "—" : averageRating.toFixed(1)}
          detail={averageRating == null ? "Waiting for the first review" : "Out of 5 community stars"}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(270px,0.75fr)]">
        <section className="overflow-hidden rounded-[26px] border border-line bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-paper-soft text-ink"><MapPin size={19} /></span>
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">Places on the map</h2>
                <p className="text-xs text-ink-soft">Manage the Funn field guide</p>
              </div>
            </div>
            <span className="rounded-full bg-paper-soft px-3 py-1.5 text-xs font-semibold text-ink-soft">{spots.length} total</span>
          </div>
          {spots.length ? (
            <ul className="divide-y divide-line px-5 sm:px-6">
              {spots.map((spot) => {
                const spotPhotos = photos.filter((photo) => photo.spotId === spot.id);
                return (
                  <li key={spot.id} className="flex flex-wrap items-center gap-3 py-4">
                    <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-paper-soft">
                      {spotPhotos[0] && (
                        <>
                          <img
                            src={spotPhotos[0].sourceUrl ?? `/api/photos/${spotPhotos[0].id}`}
                            alt={`${spot.name} photo`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            aria-label={`Delete photo from ${spot.name}`}
                            disabled={busy !== null}
                            onClick={() => void perform(`photo-${spotPhotos[0].id}`, "Permanently delete this photo?", () => removePhoto({ data: { spotId: spot.id, photoId: spotPhotos[0].id } }))}
                            className="absolute right-0.5 top-0.5 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-white disabled:opacity-60"
                          >
                            {busy === `photo-${spotPhotos[0].id}` ? <LoaderCircle size={11} className="animate-spin" /> : <Trash2 size={11} />}
                          </button>
                        </>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        to="/spots/$spotId"
                        params={{ spotId: String(spot.id) }}
                        className="font-semibold text-ink decoration-ink/30 underline-offset-4 hover:underline"
                      >
                        {spot.name}
                      </Link>
                      <p className="mt-1 truncate text-xs capitalize text-ink-soft">
                        {spot.category}{spot.neighborhood ? ` · ${spot.neighborhood}` : ""}
                        {spotPhotos.length ? ` · ${spotPhotos.length} ${spotPhotos.length === 1 ? "photo" : "photos"}` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void perform(`spot-${spot.id}`, `Delete ${spot.name} and its reviews, menu, and photos?`, () => removeSpot({ data: { id: spot.id } }))}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-clay/25 px-3 text-xs font-semibold text-clay transition-colors hover:bg-clay/5 disabled:opacity-60"
                    >
                      {busy === `spot-${spot.id}` ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />}
                      Delete
                    </button>
                    {spotPhotos.length > 1 && (
                      <div className="ml-[76px] flex w-full flex-wrap gap-2">
                        {spotPhotos.slice(1).map((photo) => (
                          <div key={photo.id} className="relative h-12 w-14 overflow-hidden rounded-lg bg-paper-soft">
                            <img src={photo.sourceUrl ?? `/api/photos/${photo.id}`} alt={`${spot.name} photo`} className="h-full w-full object-cover" />
                            <button
                              type="button"
                              aria-label={`Delete photo from ${spot.name}`}
                              disabled={busy !== null}
                              onClick={() => void perform(`photo-${photo.id}`, "Permanently delete this photo?", () => removePhoto({ data: { spotId: spot.id, photoId: photo.id } }))}
                              className="absolute right-0.5 top-0.5 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-white disabled:opacity-60"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-6 py-10 text-center text-sm text-ink-soft">No places have been added yet.</p>
          )}
        </section>

        <aside className="space-y-5">
          <section className="overflow-hidden rounded-[26px] bg-ink p-5 text-white sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/55">Community pulse</p>
                <p className="mt-3 font-display text-3xl font-semibold">{reviews.length}</p>
                <p className="mt-1 text-sm text-white/65">{reviews.length === 1 ? "thoughtful review" : "thoughtful reviews"}</p>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10"><MessageSquare size={20} /></span>
            </div>
            <div className="mt-6 border-t border-white/15 pt-4">
              <p className="text-xs text-white/55">Most-listed kind of place</p>
              <p className="mt-1 text-sm font-semibold capitalize">{mostPopularCategory ?? "Just getting started"}</p>
            </div>
          </section>

          <section className="rounded-[26px] border border-line bg-card p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">Recent reviews</h2>
                <p className="text-xs text-ink-soft">Keep the conversation kind</p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-paper-soft text-ink-soft"><Star size={16} /></span>
            </div>
            {reviews.length ? (
              <ul className="space-y-3">
                {reviews.slice(0, 3).map((review) => (
                  <li key={review.id} className="rounded-2xl bg-paper-soft/70 p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{review.author}</p>
                        <Link to="/spots/$spotId" params={{ spotId: String(review.spotId) }} className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-soft hover:text-ink">
                          {review.spotName} <ArrowUpRight size={12} />
                        </Link>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-1 text-xs font-semibold text-ink"><Star size={11} className="fill-current" /> {review.rating}</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink/75">{review.comment}</p>
                    <button
                      type="button"
                      aria-label={`Delete review by ${review.author}`}
                      disabled={busy !== null}
                      onClick={() => void perform(`review-${review.id}`, `Delete this review by ${review.author}?`, () => removeReview({ data: { id: review.id } }))}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-clay hover:underline disabled:opacity-60"
                    >
                      {busy === `review-${review.id}` ? <LoaderCircle size={12} className="animate-spin" /> : <Trash2 size={12} />}
                      Remove review
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl bg-paper-soft/70 px-4 py-6 text-center text-sm text-ink-soft">No reviews to moderate just yet.</p>
            )}
            {reviews.length > 3 && (
              <p className="mt-3 text-center text-xs text-ink-soft">{reviews.length - 3} more {reviews.length - 3 === 1 ? "review" : "reviews"} in the queue below</p>
            )}
          </section>
        </aside>
      </div>

      {reviews.length > 3 && (
        <section className="mt-6 rounded-[26px] border border-line bg-card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-paper-soft text-ink"><MessageSquare size={18} /></span>
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">More community reviews</h2>
              <p className="text-xs text-ink-soft">The latest notes from people who showed up</p>
            </div>
          </div>
          <ul className="grid gap-3 md:grid-cols-2">
            {reviews.slice(3).map((review) => (
              <li key={review.id} className="flex items-start justify-between gap-4 rounded-2xl bg-paper-soft/70 p-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{review.author} <span className="font-normal text-ink-soft">· {review.rating}/5</span></p>
                  <Link to="/spots/$spotId" params={{ spotId: String(review.spotId) }} className="text-xs text-ink-soft underline-offset-4 hover:underline">{review.spotName}</Link>
                  <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-ink/80">{review.comment}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete review by ${review.author}`}
                  disabled={busy !== null}
                  onClick={() => void perform(`review-${review.id}`, `Delete this review by ${review.author}?`, () => removeReview({ data: { id: review.id } }))}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-clay/25 text-clay disabled:opacity-60"
                >
                  {busy === `review-${review.id}` ? <LoaderCircle size={15} className="animate-spin" /> : <Trash2 size={15} />}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  detail: string;
}) {
  return (
    <article className="rounded-[22px] border border-line bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-ink-soft">{label}</p>
        <Icon size={16} className="shrink-0 text-ink-soft" />
      </div>
      <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-1 text-[11px] text-ink-soft">{detail}</p>
    </article>
  );
}
