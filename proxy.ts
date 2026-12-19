// Sends /pricing etc. to the English pages and /de/... to the German ones
// (see i18n/routing.ts). Files (anything with a dot), _next and the API
// are left alone.
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
