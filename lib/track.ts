// Custom events for Umami (see components/Analytics.tsx). They show up under
// Events in the Umami dashboard, with their data under each event's
// properties. Umami may not have loaded (blocked by the browser, or in local
// development), so a failed or missing tracker never breaks the page.
type EventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: EventData) => void };
  }
}

export function track(event: string, data?: EventData) {
  try {
    window.umami?.track(event, data);
  } catch {}
}
