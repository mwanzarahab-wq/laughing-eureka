import {
  HeadContent,
  Scripts,
  createRootRoute,
  Link,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { BottomNav } from "@/components/BottomNav";
import "../styles.css";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#111111" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Funn" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { title: "Funn — find restaurants, parks & cool spots" },
      {
        name: "description",
        content:
          "A field guide to the places worth your afternoon. Discover restaurants, parks and offbeat spots, rated and reviewed by people who actually went.",
      },
    ],
    links: [
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/icon-192.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap",
      },
    ],
  }),
  notFoundComponent: NotFound,
  errorComponent: ErrorView,
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if ("serviceWorker" in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <div className="relative flex min-h-screen flex-col">
          <main className="relative z-10 flex-1">{children}</main>
          <SiteFooter />
          <BottomNav />
        </div>
        <Scripts />
      </body>
    </html>
  );
}

function SiteFooter() {
  return (
    <footer className="pb-safe-nav relative z-10 mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-6 py-10 text-center">
        <span className="font-display text-lg font-semibold text-ink">Funn</span>
        <p className="max-w-md text-sm text-ink-soft">
          A community field guide to eating, wandering and stumbling onto
          something good. Every rating comes from someone who actually showed up.
        </p>
        <p className="text-xs text-ink-soft">
          <Link to="/privacy" className="underline">
            Privacy policy
          </Link>
          {" · "}
          <Link to="/welcome" className="underline">
            About Funn
          </Link>
        </p>
      </div>
    </footer>
  );
}

function Centered({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-28 text-center">
      <p className="font-display text-6xl font-semibold text-clay">·</p>
      <h1 className="mt-4 font-display text-3xl font-semibold text-ink">
        {title}
      </h1>
      <div className="mt-3 text-ink-soft">{children}</div>
      <Link
        to="/"
        className="mt-8 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition-transform hover:-translate-y-0.5"
      >
        Back to discovering
      </Link>
    </div>
  );
}

function NotFound() {
  return (
    <Centered title="We couldn't find that place">
      <p>The spot you're after may have moved on, or never existed.</p>
    </Centered>
  );
}

function ErrorView({ error }: { error: Error }) {
  return (
    <Centered title="Something went sideways">
      <p>{error.message || "An unexpected error occurred."}</p>
    </Centered>
  );
}
