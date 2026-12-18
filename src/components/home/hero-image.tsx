import Image from "next/image";
import { resolveHero, type HomeSettings } from "@/lib/hero";

/** Never let a slow or failing Firestore call block rendering. */
async function loadSettings(): Promise<HomeSettings | null> {
  try {
    const { getHomeSettings } = await import("@/lib/settings"); // lazy: no Firebase at import time
    return await Promise.race([
      getHomeSettings(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000)),
    ]);
  } catch {
    return null;
  }
}

/**
 * Home hero photo, chosen by the owner in /admin/settings (falls back to the
 * sunset photo). Server component: the page is statically rendered and
 * revalidated every few minutes, so no client-side Firebase is needed.
 */
export default async function HomeHeroImage({ locale }: { locale: string }) {
  const { src, alt } = resolveHero(await loadSettings(), locale);
  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority
      sizes="100vw"
      quality={72}
      className="object-cover object-[35%_50%] md:object-center"
    />
  );
}
