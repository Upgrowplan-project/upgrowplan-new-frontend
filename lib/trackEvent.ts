// [24.12.2026 · owner «pricing — 2 + 1»] One helper for non-pageview events (price answers, pricing-page clicks).
// Same path as the pageview beacon: this site's /api/track → queue → monitoring (WebEvent.event_type / event_name,
// monitoring-service/main.py:1613). Monitoring reports count only pageviews, so these events never mix into page numbers.
// Best-effort: analytics never breaks the page.

export function trackEvent(eventType: string, eventName: string): void {
  if (typeof window === "undefined") return;
  try {
    let visitorId: string | undefined;
    let sessionId: string | undefined;
    try {
      visitorId = window.localStorage.getItem("up_vid") || undefined;
      sessionId = window.sessionStorage.getItem("up_sid") || undefined;
    } catch {
      /* storage blocked */
    }
    const body = JSON.stringify({
      path: window.location.pathname,
      url: window.location.href,
      locale: window.location.pathname.startsWith("/ru") ? "ru" : "en",
      event_type: eventType.slice(0, 50),
      event_name: eventName.slice(0, 120),
      visitor_id: visitorId,
      session_id: sessionId,
    });
    const sent =
      typeof navigator !== "undefined" && "sendBeacon" in navigator
        ? navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }))
        : false;
    if (!sent) {
      void fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    }
  } catch {
    /* never break the page */
  }
}
