import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, LogOut, Shield } from "lucide-react";
import { SpotCard, type SpotSummary } from "@/components/SpotCard";
import { useAuth } from "@/lib/auth";
import { useFavorites } from "@/lib/favorites";
import { listSpots } from "@/server/spots.functions";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Your profile — Funn" }] }),
  loader: async () => ({ spots: await listSpots({ data: {} }) }),
  component: Profile,
});

function Profile() {
  const { spots } = Route.useLoaderData();
  const { user, loading, refresh } = useAuth();
  const { favoriteIds } = useFavorites();
  const [error, setError] = useState<string | null>(null);
  const savedSpots = spots.filter((spot) => favoriteIds.includes(spot.id));

  const signOut = async () => {
    setError(null);
    try {
      const identity = await import("@netlify/identity");
      await identity.logout();
      await refresh();
      window.location.assign("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign out.");
    }
  };

  if (loading) {
    return <section className="mx-auto max-w-2xl px-6 py-20 text-center text-sm text-ink-soft">Loading your profile…</section>;
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-lg px-6 pb-8 pt-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-ink">Your profile</h1>
        <p className="mt-3 text-sm text-ink-soft">Sign in to see your account and saved places.</p>
        <Link to="/login" className="mt-6 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white">
          Sign in
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-6 pb-8 pt-12">
      <div className="rounded-[28px] bg-paper-soft p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">Your account</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink">{user.name || "Funn member"}</h1>
        <p className="mt-1 text-sm text-ink-soft">{user.email}</p>
        {user.createdAt && (
          <p className="mt-3 text-xs text-ink-soft">
            Member since {new Date(user.createdAt).toLocaleDateString()}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          {user.roles?.includes("admin") && (
            <Link to="/admin" className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-white">
              <Shield size={16} /> Admin dashboard
            </Link>
          )}
          <button type="button" onClick={() => void signOut()} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-medium text-ink">
            <LogOut size={16} /> Sign out
          </button>
        </div>
        {error && <p role="alert" className="mt-4 text-sm font-medium text-clay">{error}</p>}
      </div>

      <div className="mb-5 mt-9 flex items-center gap-3">
        <Heart size={21} className="text-clay" />
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">Saved places</h2>
          <p className="text-sm text-ink-soft">Favorites saved on this device.</p>
        </div>
      </div>
      {savedSpots.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {savedSpots.map((spot, index) => (
            <SpotCard key={spot.id} spot={spot as SpotSummary} index={index} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line bg-card/60 px-6 py-12 text-center">
          <p className="text-sm text-ink-soft">No saved places yet.</p>
          <Link to="/" className="mt-4 inline-block text-sm font-semibold text-ink underline">Explore places</Link>
        </div>
      )}
    </section>
  );
}
