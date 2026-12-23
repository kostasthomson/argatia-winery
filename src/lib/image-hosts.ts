/**
 * Hosts next/image may load from. Shared by next.config.ts and the admin forms:
 * an image from any other host makes next/image throw and takes the page down,
 * so the forms reject it and content-docs.ts drops it.
 */
export const IMAGE_HOSTS = ["firebasestorage.googleapis.com", "www.argatia.gr"];

export function isAllowedImage(src: string): boolean {
  if (/^\/images\/[\w./-]+$/.test(src)) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && IMAGE_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
}
