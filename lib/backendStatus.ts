/**
 * Backend availability detection.
 * Fires a window CustomEvent when any backend is unreachable so the global
 * ServerDownBanner can surface it without coupling individual components.
 */

/**
 * [30.11 · owner «сегодня отключаем Heroku … поставить во все места уведомления о технических работах (на 2 языках)»]
 * Planned maintenance: the Heroku backend was stopped on 30.11, the move to Hetzner starts on 01.12. While true, the global
 * ServerDownBanner is shown on every page right away (no failed request needed) and the market research page explains the
 * locked form by the maintenance. Set back to false after the move.
 */
export const PLANNED_MAINTENANCE = false; // 01.12: backend moved to Hetzner (mrs / dra / users-api / monitoring-api / blog-api / finmodel-api .upgrowplan.com)

export function emitBackendDown(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("backend-unavailable"));
  }
}

/** True when the error is a network-level failure (server not reachable at all). */
export function isNetworkError(e: unknown): boolean {
  if (!(e instanceof TypeError)) return false;
  const msg = e.message.toLowerCase();
  return (
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("network request failed") ||
    msg.includes("load failed")
  );
}

/** True for HTTP statuses that indicate a downed/overloaded server. */
export function isServerDownStatus(status: number): boolean {
  return status === 502 || status === 503 || status === 504 || status === 521 || status === 522;
}

/**
 * Wraps a fetch call. Emits `backend-unavailable` on network error or 5xx.
 * Re-throws so callers can still handle errors locally.
 */
export async function fetchWithDownDetect(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  try {
    const res = await fetch(input, init);
    if (isServerDownStatus(res.status)) {
      emitBackendDown();
    }
    return res;
  } catch (e) {
    if (isNetworkError(e)) emitBackendDown();
    throw e;
  }
}
