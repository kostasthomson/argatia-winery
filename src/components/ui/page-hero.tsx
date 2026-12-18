import Image from "next/image";
import type { StaticImageData } from "next/image";

interface PageHeroProps {
  /** Photo; render via next/image, never as a CSS background */
  src: string | StaticImageData;
  alt: string;
  title: string;
  subtitle?: string;
  /** Hero height classes; defaults to the inner-page height */
  heightClass?: string;
  /** Mark the LCP image of the page (only one per page) */
  priority?: boolean;
  /** Extra position for object-fit */
  objectPosition?: string;
  children?: React.ReactNode;
}

/**
 * Inner-page hero. Photo is a real <img> through next/image (AVIF/WebP, srcset),
 * with a dark gradient overlay for legible white text. Pulled behind the
 * fixed header with a negative top margin.
 */
export default function PageHero({
  src,
  alt,
  title,
  subtitle,
  heightClass = "h-[480px]",
  priority = true,
  objectPosition = "center",
  children,
}: PageHeroProps) {
  return (
    <section
      data-hero
      className={`relative flex items-center justify-center text-center text-white -mt-20 md:-mt-24 pt-20 md:pt-24 ${heightClass}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="100vw"
        quality={72}
        className="object-cover"
        style={{ objectPosition }}
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/35 to-black/60"
        aria-hidden="true"
      />
      <div className="relative container mx-auto px-6 max-w-3xl">
        <h1 className="text-4xl md:text-6xl tracking-wide text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.35)]">
          {title}
        </h1>
        <div
          className="w-16 h-px bg-[var(--color-gold)] mx-auto mt-6 mb-6"
          aria-hidden="true"
        />
        {subtitle && (
          <p className="text-lg md:text-xl text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.45)]">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
