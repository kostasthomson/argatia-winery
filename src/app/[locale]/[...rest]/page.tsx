import { notFound } from "next/navigation";

/** Any unknown path under /el or /en renders the locale not-found page. */
export default function CatchAll() {
  notFound();
}
