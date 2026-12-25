import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { Compass, Star, Utensils, Plus } from "lucide-react";

export const Route = createFileRoute("/welcome")({
  head: () => ({ meta: [{ title: "Welcome to Funn" }] }),
  component: Welcome,
});

const features = [
  { Icon: Compass, title: "Discover places near you", sub: "Filter by stays, restaurants, parks and more" },
  { Icon: Star, title: "Read honest ratings", sub: "Every star comes from a real visit" },
  { Icon: Utensils, title: "Check menus and prices", sub: "See what it costs before you go" },
  { Icon: Plus, title: "Add your own finds", sub: "Put a new place on the map in a minute" },
];

function Welcome() {
  useEffect(() => {
    try {
      localStorage.setItem("funn_seen", "1");
    } catch {
      /* ignore */
    }
  }, []);
  return (
    <div className="mx-auto max-w-5xl pb-8">
      <section className="relative overflow-hidden rounded-b-[36px] text-white">
        <img
          src="/images/hero-sunset.jpg"
          alt="Guests dining on chairs in a shallow river at sunset"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: "30% 50%" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 to-black/55" />
        <div
          className="relative flex min-h-[32rem] flex-col justify-between px-6 pb-7"
          style={{ paddingTop: "calc(3.5rem + env(safe-area-inset-top, 0px))" }}
        >
          <div>
            <p className="text-[22px] font-semibold">Funn</p>
            <h1 className="mt-14 max-w-sm text-[31px] font-medium leading-[1.18]">
              Find the places worth your afternoon
            </h1>
            <p className="mt-4 max-w-xs text-sm leading-relaxed opacity-90">
              Restaurants, parks and hidden spots, rated by people who actually went.
            </p>
          </div>
          <div className="mt-10 grid max-w-md gap-2.5">
            <Link to="/login" className="grid h-14 place-items-center rounded-full bg-white text-[15px] font-medium text-ink">
              Get started
            </Link>
            <Link to="/" className="glass grid h-14 place-items-center rounded-full text-[15px] font-medium text-white">
              Browse as guest
            </Link>
          </div>
        </div>
      </section>

      <h2 className="px-6 pb-2 pt-7 text-[19px] font-medium">What you can do</h2>
      <ul className="grid gap-5 px-6 pt-3 sm:grid-cols-2">
        {features.map(({ Icon, title, sub }) => (
          <li key={title} className="flex gap-3">
            <Icon size={22} strokeWidth={1.6} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">{title}</p>
              <p className="text-xs text-ink-soft">{sub}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
