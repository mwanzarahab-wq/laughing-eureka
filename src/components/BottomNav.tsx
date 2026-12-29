import { Link, useRouterState } from "@tanstack/react-router";
import { Compass, Heart, Plus, User } from "lucide-react";
import { useAuth } from "@/lib/auth";

const tabs = [
  { to: "/", label: "Discover", Icon: Compass, exact: true },
  { to: "/favorites", label: "Saved", Icon: Heart, exact: false },
  { to: "/submit", label: "Add spot", Icon: Plus, exact: false },
] as const;

/** Floating dark pill navigation, pinned to the bottom like the app design. */
export function BottomNav() {
  const path = useRouterState({ select: (st) => st.location.pathname });
  const { user } = useAuth();
  if (path.startsWith("/spots/")) return null;
  const accountTab = user
    ? { to: "/profile" as const, label: "Profile", Icon: User, exact: false }
    : { to: "/login" as const, label: "Account", Icon: User, exact: false };
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-4 z-40 mx-auto flex h-16 max-w-md items-center justify-around rounded-full bg-ink/90 px-2 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] backdrop-blur-md"
      style={{ bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
    >
      {[...tabs, accountTab].map(({ to, label, Icon, exact }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact }}
          className="min-h-12 min-w-[72px] rounded-full px-3 py-1.5 grid justify-items-center gap-0.5 text-[11px] font-medium text-[#a6a6aa] transition-[color,background-color,transform] duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          activeProps={{ className: "scale-[1.03] bg-white/15 text-white" }}
        >
          <Icon size={22} strokeWidth={1.7} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
