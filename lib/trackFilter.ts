// [25.12.2026 · owner «делаем» TODO п.22 — свои визиты не должны попадать в цифры сайта] Measured 25.12 in monitoring
// (web_events): of 657 pageviews in the week from 21.12, 543 came from HeadlessChrome — our own page checks, not
// people; in the 28 days to 21.12 (the baseline of TODO п.32) 321 of 760. Two sources: (1) a site started on a
// laptop (`next start`) has the live queue keys in .env.local, so its pageviews land in the real statistics (no
// x-vercel-ip-country → country empty: 497 of them, one IP); (2) checks of the live site with a browser without a
// window. A browser without a window is never a visitor. Tests that need the event path set EVENT_QUEUE_KEY (their
// own list, never flushed to monitoring) — then nothing is skipped.
//
// «Served by Vercel» = the request carries x-vercel-id (Vercel adds it to every request it routes:
// vercel.com/docs/headers/request-headers) or the VERCEL=1 system variable is exposed — either one is enough, so
// hiding system variables in the project settings cannot switch the live statistics off.

export type TrackEnv = { VERCEL?: string; EVENT_QUEUE_KEY?: string };

/** Why this pageview/event is not recorded, or null to record it. */
export function trackSkipReason(env: TrackEnv, vercelId: string | null, userAgent: string): string | null {
  if (env.EVENT_QUEUE_KEY) return null; // a test writing to its own list
  if (!vercelId && env.VERCEL !== "1") return "not-served-by-vercel"; // local `next dev` / `next start`
  if (/headless/i.test(userAgent || "")) return "headless-browser";
  return null;
}
