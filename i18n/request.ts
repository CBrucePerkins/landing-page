// The messages for each request's language, from messages/<locale>.json.
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    // Dates on the site are calendar dates (a beta start month, a post's
    // date), so they're shown the same wherever the visitor is.
    timeZone: "UTC",
    formats: {
      dateTime: {
        // The beta's start (lib/beta.ts): "January 2027".
        monthYear: { month: "long", year: "numeric" },
      },
    },
  };
});
