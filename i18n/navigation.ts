// Locale-aware Link, redirect and pathname helpers: a Link to "/support" on
// a German page goes to /de/support.
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
