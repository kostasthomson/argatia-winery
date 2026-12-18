import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/**
 * Locale-aware navigation utilities created from the app's routing config.
 * Import Link, useRouter, usePathname, getPathname and redirect from here instead of
 * next/navigation, so they handle locale prefixes and localized pathnames.
 */
export const { Link, useRouter, usePathname, redirect, getPathname } =
  createNavigation(routing);
