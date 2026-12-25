import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy policy — Funn" }] }),
  component: Privacy,
});

const sections: { title: string; body: string | string[] }[] = [
  { title: "What we collect", body: [
    "Account details: your name and email address when you create an account.",
    "Your contributions: reviews, star ratings, and the places and menu items you add.",
    "Basic device and usage data, such as browser type and pages visited, to keep the app working.",
    "Your location, only if you allow it, to show places near you.",
  ] },
  { title: "How we use it", body: "We use your information to sign you in, show your reviews and saved places, keep the app secure, and improve it. We do not sell your personal information." },
  { title: "What other people can see", body: "Reviews and places you add are public and show the name you gave. Your email address and password are never shown to other users." },
  { title: "Storage on your device", body: "Funn is an installable web app. It stores a small amount of data on your device, such as your sign-in session, your saved places and cached pages, so it loads fast and works with a weak connection. You can clear this in your browser settings." },
  { title: "Sharing", body: "We share data only with the services that host and run Funn (our hosting, database and sign-in providers), or when the law requires it." },
  { title: "Keeping your data", body: "We keep your account data while your account is open. You can ask us to delete your account and the reviews linked to it at any time." },
  { title: "Your choices", body: "You can ask to see, correct or delete your data. Children under 13 should not use Funn." },
  { title: "Contact", body: "Questions or requests: rahabjuvenalis488@gmail.com" },
  { title: "Changes", body: "If we change this policy, we will update the date above and tell you in the app." },
];

function Privacy() {
  return (
    <article className="mx-auto max-w-2xl px-6 pb-8" style={{ paddingTop: "calc(3.5rem + env(safe-area-inset-top, 0px))" }}>
      <Link to="/" className="text-sm text-ink-soft underline">← Back to Funn</Link>
      <h1 className="mt-4 text-2xl font-medium">Privacy policy</h1>
      <p className="mt-1 text-xs text-ink-soft">Last updated 20 November 2026</p>
      <p className="mt-4 text-sm leading-relaxed text-ink/80">
        Funn helps you find restaurants, parks and hidden spots. This page explains what we collect, why, and the choices you have.
      </p>
      {sections.map(({ title, body }) => (
        <section key={title}>
          <h2 className="mb-1.5 mt-6 text-[15px] font-medium">{title}</h2>
          {Array.isArray(body) ? (
            <ul className="list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-ink/80">
              {body.map((b) => <li key={b}>{b}</li>)}
            </ul>
          ) : (
            <p className="text-[13px] leading-relaxed text-ink/80">{body}</p>
          )}
        </section>
      ))}
    </article>
  );
}
