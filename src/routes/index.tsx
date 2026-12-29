import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, X, User, ArrowRight } from "lucide-react";
import { listSpots } from "@/server/spots.functions";
import { SpotCard, type SpotSummary } from "@/components/SpotCard";
import { CATEGORY_META, CATEGORY_ORDER, type Category } from "@/lib/spots";

type SpotSearch = { category?: Category; q?: string };

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): SpotSearch => {
    const category = search.category as string | undefined;
    const q = search.q as string | undefined;
    return {
      category: CATEGORY_ORDER.includes(category as Category)
        ? (category as Category)
        : undefined,
      q: typeof q === "string" && q.trim() ? q.trim() : undefined,
    };
  },
  loaderDeps: ({ search }) => ({ category: search.category, q: search.q }),
  loader: async ({ deps }) => {
    const spots = await listSpots({
      data: { category: deps.category, search: deps.q },
    });
    return { spots };
  },
  component: Home,
});

function Home() {
  const { spots } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [term, setTerm] = useState(search.q ?? "");

  // First-time visitors see the welcome page once.
  useEffect(() => {
    try {
      if (!localStorage.getItem("funn_seen")) navigate({ to: "/welcome", replace: true });
    } catch {
      /* storage unavailable: skip the intro */
    }
  }, [navigate]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      search: (prev) => ({ ...prev, q: term.trim() || undefined }),
    });
  };

  const clearSearch = () => {
    setTerm("");
    navigate({ search: (prev) => ({ ...prev, q: undefined }) });
  };

  return (
    <div className="mx-auto max-w-5xl">
      <Hero
        term={term}
        setTerm={setTerm}
        onSubmit={submitSearch}
        onClear={clearSearch}
        hasQuery={Boolean(search.q)}
      />

      <section className="px-6 pt-6">
        <FilterTabs active={search.category} query={search.q} />
        <Link
          to="/submit"
          className="mt-5 flex items-center justify-between rounded-2xl border border-line bg-card px-5 py-4 text-sm font-medium text-ink transition-colors hover:border-ink/40"
        >
          <span>Know a place worth sharing? Add a spot</span>
          <ArrowRight size={18} className="shrink-0" />
        </Link>
      </section>

      <section className="px-6 pb-8">
        <ResultsHeading count={spots.length} search={search} />

        {spots.length === 0 ? (
          <EmptyState hasFilters={Boolean(search.category || search.q)} />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {spots.map((spot, i) => (
              <SpotCard key={spot.id} spot={spot as SpotSummary} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Hero({
  term,
  setTerm,
  onSubmit,
  onClear,
  hasQuery,
}: {
  term: string;
  setTerm: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClear: () => void;
  hasQuery: boolean;
}) {
  return (
    <section className="relative overflow-hidden rounded-b-[36px] text-white">
      <img
        src="/images/hero-lake.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: "50% 60%" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 to-black/45" />
      <div
        className="relative px-6 pb-28 sm:pb-32"
        style={{ paddingTop: "calc(3.25rem + env(safe-area-inset-top, 0px))" }}
      >
        <div className="flex items-center justify-between text-sm opacity-90">
          <span className="text-xl font-semibold">Funn</span>
          <Link to="/login" aria-label="Account" className="p-1">
            <User size={22} strokeWidth={1.7} />
          </Link>
        </div>
        <h1 className="rise mt-9 max-w-md text-[22px] font-medium leading-snug sm:text-3xl">
          Hey there! Tell us where you want to go
        </h1>
      </div>

      <form
        onSubmit={onSubmit}
        className="search-control glass absolute inset-x-6 bottom-6 mx-auto flex max-w-xl items-center gap-3 rounded-full px-5"
      >
        <button
          type="button"
          onClick={onClear}
          disabled={!hasQuery}
          aria-label="Clear search"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-default"
        >
          <span className="search-icon-stack" aria-hidden="true">
            <Search className={`search-icon ${hasQuery ? "search-icon-hidden" : ""}`} size={20} />
            <X className={`search-icon search-icon-x ${hasQuery ? "search-icon-visible" : ""}`} size={20} />
          </span>
        </button>
        <input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search places"
          className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-white/80"
          aria-label="Search spots"
        />
      </form>
    </section>
  );
}

function FilterTabs({
  active,
  query,
}: {
  active?: Category;
  query?: string;
}) {
  const base =
    "shrink-0 snap-start rounded-full border border-ink px-[18px] py-2.5 text-sm transition-[background-color,color,transform] duration-200";
  return (
    <div className="-mx-6 flex snap-x snap-proximity gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none]">
      <Link
        to="/"
        search={{ q: query }}
        className={`${base} min-h-11 ${!active ? "scale-[1.03] bg-ink text-white" : "bg-card text-ink"}`}
        aria-current={!active ? "page" : undefined}
      >
        Any type
      </Link>
      {CATEGORY_ORDER.map((cat) => (
        <Link
          key={cat}
          to="/"
          search={{ category: cat, q: query }}
          className={`${base} min-h-11 ${active === cat ? "scale-[1.03] bg-ink text-white" : "bg-card text-ink"}`}
          aria-current={active === cat ? "page" : undefined}
        >
          {CATEGORY_META[cat].plural}
        </Link>
      ))}
    </div>
  );
}

function ResultsHeading({
  count,
  search,
}: {
  count: number;
  search: SpotSearch;
}) {
  const label = search.category
    ? CATEGORY_META[search.category].plural
    : "Places";
  return (
    <div className="mb-6 mt-8 flex items-baseline justify-between gap-4 border-b border-line pb-3">
      <h2 className="font-display text-2xl font-semibold text-ink">
        {search.q ? `Results for “${search.q}”` : label}
      </h2>
      <span className="text-sm text-ink-soft">
        {count} {count === 1 ? "place" : "places"}
      </span>
    </div>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-card/60 px-6 py-20 text-center">
      <p className="font-display text-2xl font-semibold text-ink">
        Nothing here yet
      </p>
      <p className="mx-auto mt-2 max-w-sm text-ink-soft">
        {hasFilters
          ? "No places match your search. Try a different word or clear the filters."
          : "Be the first to put a place on the map."}
      </p>
      <Link
        to="/submit"
        className="mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition-transform hover:-translate-y-0.5"
      >
        Add a spot
      </Link>
    </div>
  );
}
