import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — Funn" }] }),
  component: Login,
});

function friendly(err: unknown): string {
  const e =
    typeof err === "object" && err !== null
      ? (err as {
          name?: string;
          status?: number;
          message?: string;
          msg?: string;
          error_description?: string;
        })
      : undefined;
  if (e?.name === "MissingIdentityError")
    return "Sign-in isn’t set up on this site yet. Enable Identity in the Netlify dashboard.";
  if (e?.status === 401) return "That email or password isn’t right.";
  return (
    e?.message ||
    e?.msg ||
    e?.error_description ||
    (typeof err === "string" && err.trim()) ||
    "Something went wrong. Please try again."
  );
}

function Login() {
  const { user, loading, refresh } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const up = mode === "up";

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    const name = String(f.get("name") ?? "").trim();
    setNotice("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (password.length < 8) return setError("Use a password with at least 8 characters.");
    setError("");
    setBusy(true);
    try {
      const identity = await import("@netlify/identity");
      if (up) {
        const created = (await identity.signup(
          email,
          password,
          name ? { full_name: name } : undefined,
        )) as { emailVerified?: boolean };
        if (created?.emailVerified === false) {
          setMode("in");
          setNotice("Check your email to confirm your account, then sign in.");
          return;
        }
      } else {
        await identity.login(email, password);
      }
      await refresh();
      await navigate({ to: "/" });
    } catch (err) {
      setError(friendly(err));
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    try {
      const identity = await import("@netlify/identity");
      await identity.logout();
    } finally {
      await refresh();
    }
  };

  const field =
    "w-full rounded-full bg-paper-soft px-5 py-3.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ink";

  return (
    <div className="mx-auto max-w-md pb-8">
      <section className="relative overflow-hidden rounded-b-[36px] text-white">
        <img src="/images/hero-lake.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 to-black/50" />
        <div className="relative px-6 pb-10" style={{ paddingTop: "calc(3.5rem + env(safe-area-inset-top, 0px))" }}>
          <p className="text-[22px] font-semibold">Funn</p>
          <h1 className="mt-9 text-[22px] font-medium leading-snug">
            {user ? "You’re signed in" : up ? "Create your account" : "Welcome back. Find your next favorite place"}
          </h1>
        </div>
      </section>

      {user ? (
        <div className="grid gap-3.5 px-6 pt-6">
          <p className="px-2 text-sm text-ink-soft">
            Signed in as <span className="font-medium text-ink">{user.name || user.email}</span>
          </p>
          <Link to="/" className="grid h-14 place-items-center rounded-full bg-ink text-[15px] font-medium text-white">
            Continue to Funn
          </Link>
          <button type="button" onClick={signOut} className="h-14 rounded-full border border-ink text-[15px] font-medium">
            Sign out
          </button>
        </div>
      ) : (
        <>
          <div className="flex gap-2 px-6 pt-6" role="tablist">
            {(["in", "up"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => { setMode(m); setError(""); setNotice(""); }}
                className={`rounded-full border border-ink px-[18px] py-2.5 text-sm ${mode === m ? "bg-ink text-white" : "bg-card text-ink"}`}
              >
                {m === "in" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="grid gap-3.5 px-6 pt-5" noValidate>
            {up && <input name="name" placeholder="Full name" autoComplete="name" aria-label="Full name" className={field} />}
            <input name="email" type="email" placeholder="Email address" autoComplete="email" aria-label="Email address" className={field} />
            <input name="password" type="password" placeholder="Password" autoComplete={up ? "new-password" : "current-password"} aria-label="Password" className={field} />
            {error && <p role="alert" className="px-2 text-[13px] text-[#c0392b]">{error}</p>}
            {notice && <p role="status" className="px-2 text-[13px] text-ink-soft">{notice}</p>}
            <button type="submit" disabled={busy || loading} className="mt-1 h-14 rounded-full bg-ink text-[15px] font-medium text-white disabled:opacity-60">
              {busy ? "Please wait…" : up ? "Create account" : "Sign in"}
            </button>
            <Link to="/" className="text-center text-[13px] text-ink-soft underline">Continue as guest</Link>
            <Link to="/privacy" className="text-center text-[13px] text-ink-soft underline">Privacy policy</Link>
          </form>
        </>
      )}
    </div>
  );
}
