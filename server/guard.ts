/*
 * Who may use the server, and how often. Best effort: it stops other websites and casual abuse.
 * A script can fake any header, so the real ceiling is the quota set on the Gemini key itself.
 */

export interface OriginCheck {
  allowed: boolean;
  /** Added to every response, errors included, or the browser hides the answer from the app */
  headers: Record<string, string>;
}

/** Same website, or one named in ALLOWED_ORIGINS. Requests without browser headers (curl) pass. */
export function checkOrigin(req: Request, allowedOrigins: string[]): OriginCheck {
  const headers: Record<string, string> = allowedOrigins.length > 0 ? { vary: "Origin" } : {};
  const origin = req.headers.get("origin");
  if (origin !== null && allowedOrigins.includes(origin.toLowerCase()))
    return { allowed: true, headers: { ...headers, "access-control-allow-origin": origin } };

  const site = req.headers.get("sec-fetch-site");
  if (site !== null) return { allowed: site === "same-origin", headers };
  // Older browsers send only Origin. Compare hosts: behind a proxy, http and https can differ.
  return { allowed: origin === null || hostOf(origin) === ownHost(req), headers };
}

const hostOf = (url: string): string | null => (URL.canParse(url) ? new URL(url).host : null);
const ownHost = (req: Request): string | null => req.headers.get("host") ?? hostOf(req.url);

/** The browser's question before a request from another website or an app wrapper */
export const preflight = ({ allowed, headers }: OriginCheck): Response =>
  new Response(null, {
    status: allowed ? 204 : 403,
    headers: allowed
      ? {
          ...headers,
          "access-control-allow-methods": "POST",
          "access-control-allow-headers": "content-type, x-bill-type",
          "access-control-max-age": "7200",
        }
      : headers,
  });

const WINDOW_MS = 60_000;
/** Keeps a flood of different addresses from filling the memory */
const MAX_VISITORS = 5_000;

export interface Limiter {
  /** Counts this request. False once the visitor has made `perMinute` in the current minute. */
  allow(visitor: string, perMinute: number, now?: number): boolean;
}

/** Counts in memory, so each running copy of the server has its own count (see DEPLOY.md) */
export function createLimiter(maxVisitors = MAX_VISITORS): Limiter {
  const visits = new Map<string, { count: number; until: number }>();
  return {
    allow(visitor, perMinute, now = Date.now()) {
      if (perMinute <= 0) return true;
      const visit = visits.get(visitor);
      if (visit && visit.until > now) return ++visit.count <= perMinute;
      // Removed first, so the map stays in order of age and the first entry is the oldest
      visits.delete(visitor);
      if (visits.size >= maxVisitors) visits.delete(visits.keys().next().value ?? "");
      visits.set(visitor, { count: 1, until: now + WINDOW_MS });
      return true;
    },
  };
}
