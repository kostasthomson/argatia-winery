import { SITE_URL } from "@/lib/site";

/**
 * Public page address as seen from the panel (browser only). On the admin
 * subdomain the public site is another host; on localhost and *.vercel.app it
 * is the same one.
 */
export function publicUrl(path: string): string {
  const onAdminHost = typeof window !== "undefined" && !!process.env.NEXT_PUBLIC_ADMIN_HOST
    ? window.location.hostname === process.env.NEXT_PUBLIC_ADMIN_HOST
    : typeof window !== "undefined" && window.location.hostname.startsWith("admin.");
  return onAdminHost ? `${SITE_URL}${path}` : path;
}
