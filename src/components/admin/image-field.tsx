"use client";

import { useState } from "react";
import { uploadImage, type ImageFolder } from "@/lib/storage";
import { validateImageFile } from "@/lib/validation";
import type { FormLike } from "@/components/admin/fields";

/** Photos that ship with the site, offered as ready choices. */
const LIBRARY = {
  bottles: ["naousa.png", "haroula-red.png", "haroula-white.png", "choris.png", "nevma.png"].map((f) => `/images/wines/${f}`),
  places: [
    "/images/vineyard-aerial.jpg",
    "/images/winery-house.jpg",
    "/images/winery-hero.jpg",
    "/images/hero-sunset.jpg",
    "/images/wines/naousa-lifestyle.jpg",
  ],
  people: ["charoula", "panagiotis", "christoforos", "konstantinos"].map((f) => `/images/people/${f}.jpg`),
};

/** Drop zone that hands a checked image file to `onFile`. */
export function ImageDrop({
  label,
  busy,
  onFile,
  onError,
}: {
  label: string;
  busy?: boolean;
  onFile: (file: File) => void;
  onError: (message: string) => void;
}) {
  const [over, setOver] = useState(false);
  const take = (file: File | undefined) => {
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) onError(problem);
    else onFile(file);
  };
  return (
    <label
      className={`adm-drop ${over ? "over" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files[0]);
      }}
    >
      <span className="font-medium">{busy ? "Ανεβαίνει…" : label}</span>
      <span className="text-[14px] text-[var(--a-soft)]">Σύρετε εδώ ή πατήστε για επιλογή. JPG, PNG ή WebP, έως 25MB.</span>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        disabled={busy}
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </label>
  );
}

/** Photo of an item: preview, upload, or one of the photos already on the site. */
export default function ImageField({
  form,
  k,
  label,
  folder,
  library,
  required,
}: {
  form: FormLike;
  k: string;
  label: string;
  folder: ImageFolder;
  library: keyof typeof LIBRARY;
  required?: boolean;
}) {
  const src = (form.value as Record<string, unknown>)[k] as string | null;
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [showLibrary, setShowLibrary] = useState(false);
  const change = (v: string | null) => {
    setProblem("");
    form.set(k as never, v as never);
  };

  async function upload(file: File) {
    setBusy(true);
    setProblem("");
    try {
      change(await uploadImage(folder, file));
    } catch (e) {
      console.error("Image upload failed:", e);
      setProblem(
        "Η φωτογραφία δεν ανέβηκε. Δοκιμάστε ξανά. Αν επιμένει, ελέγξτε ότι το έργο Firebase είναι στο πλάνο Blaze, ή διαλέξτε φωτογραφία του ιστοτόπου.",
      );
    } finally {
      setBusy(false);
    }
  }

  const error = problem || form.errors[k];
  return (
    <div data-field={k}>
      <p className="adm-label">
        {label}
        {!required && <span className="opt">προαιρετικό</span>}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {src && (
          <div className="adm-photo min-h-[170px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="Η φωτογραφία που εμφανίζεται τώρα" />
          </div>
        )}
        <ImageDrop label={src ? "Αλλαγή φωτογραφίας" : "Ανεβάστε φωτογραφία"} busy={busy} onFile={upload} onError={setProblem} />
      </div>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="flex flex-wrap gap-2 mt-3">
        <button type="button" className="adm-btn" aria-expanded={showLibrary} onClick={() => setShowLibrary((s) => !s)}>
          Φωτογραφίες του ιστοτόπου
        </button>
        {src && !required && (
          <button type="button" className="adm-btn danger" onClick={() => change(null)}>
            Αφαίρεση
          </button>
        )}
      </div>
      {showLibrary && (
        <div className="adm-library mt-3">
          {LIBRARY[library].map((p, i) => (
            <button key={p} type="button" aria-pressed={src === p} aria-label={`Φωτογραφία ${i + 1}`} onClick={() => change(p)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
