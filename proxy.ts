// Sends /pricing etc. to the English pages and /de/... to the German ones
// (see i18n/routing.ts). Files (anything with a dot), _next, the API and
// generated share images are left alone: a blog post's share image lives at
// /en/blog/<post>/opengraph-image (no extension), and link previews
// shouldn't have to follow a redirect to it.
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*/opengraph-image|.*/twitter-image|.*\\..*).*)",
};
