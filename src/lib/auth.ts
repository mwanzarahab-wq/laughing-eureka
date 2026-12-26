import { useCallback, useEffect, useState } from "react";

export interface AuthUser {
  id?: string;
  email?: string;
  name?: string;
  createdAt?: string;
  roles?: string[];
}

/**
 * Current Netlify Identity user. @netlify/identity is loaded lazily so server
 * rendering never touches it; `user` is null until the browser has checked.
 */
export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const identity = await import("@netlify/identity");
      const u = (await identity.getUser()) as AuthUser | null;
      setUser(
        u
          ? {
              id: u.id,
              email: u.email,
              name: u.name,
              createdAt: u.createdAt,
              roles: u.roles,
            }
          : null,
      );
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let off: (() => void) | undefined;
    (async () => {
      try {
        const identity = await import("@netlify/identity");
        // Finishes email-confirmation and recovery links that land on the site.
        await identity.handleAuthCallback().catch(() => null);
        off = identity.onAuthChange(() => {
          void refresh();
        }) as unknown as () => void;
      } catch {
        /* Identity unavailable (for example during local dev) */
      }
      await refresh();
    })();
    return () => off?.();
  }, [refresh]);

  return { user, loading, refresh };
}
