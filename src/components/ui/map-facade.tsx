"use client";

import { useState } from "react";

interface MapFacadeProps {
  /** Google Maps embed URL, only requested after the click */
  src: string;
  /** Accessible title for the iframe once loaded */
  title: string;
  /** Button text, e.g. "Google Map" */
  label: string;
  hint: string;
  className?: string;
}

/**
 * Click-to-load map. No third-party request (and no Google scripts) happens
 * until the visitor asks for the map, which keeps the page fast and private.
 */
export default function MapFacade({ src, title, label, hint, className = "" }: MapFacadeProps) {
  const [loaded, setLoaded] = useState(false);

  if (loaded) {
    return (
      <iframe
        title={title}
        src={src}
        className={`w-full border-0 ${className}`}
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setLoaded(true)}
      className={`photo-slot w-full cursor-pointer hover:border-[var(--color-gold)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[var(--color-dark)] ${className}`}
    >
      <span>
        <span className="block text-lg text-[var(--color-dark)]">{label}</span>
        <span className="block text-sm underline underline-offset-4">{hint}</span>
      </span>
    </button>
  );
}
