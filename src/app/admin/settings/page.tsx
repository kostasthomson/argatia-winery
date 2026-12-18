"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/auth/auth-guard";
import AdminHeader from "@/components/admin/admin-header";
import { getHomeSettings, saveHomeSettings } from "@/lib/settings";
import { uploadNewsImage } from "@/lib/storage";
import { validateImageFile } from "@/lib/validation";
import { HERO_PRESETS, type HomeSettings } from "@/lib/hero";

export default function AdminSettingsPage() {
  return (
    <AuthGuard>
      <HeroSettings />
    </AuthGuard>
  );
}

type Status = "loading" | "idle" | "saving" | "saved" | "error";

function HeroSettings() {
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");
  /** "preset:<id>" or an https image URL */
  const [hero, setHero] = useState("preset:sunset");
  const [alt_el, setAltEl] = useState("");
  const [alt_en, setAltEn] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    getHomeSettings()
      .then((s) => {
        if (s?.heroImage) setHero(s.heroImage);
        setAltEl(s?.heroAlt_el ?? "");
        setAltEn(s?.heroAlt_en ?? "");
        setStatus("idle");
      })
      .catch(() => setStatus("idle"));
  }, []);

  const isCustom = hero.startsWith("https://") || file !== null;

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const err = validateImageFile(f);
    if (err) {
      setMessage(err);
      setStatus("error");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setStatus("idle");
    setMessage("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    setMessage("");
    try {
      let heroImage = hero;
      if (file) heroImage = await uploadNewsImage(file);
      const settings: HomeSettings = { heroImage };
      if (heroImage.startsWith("https://")) {
        settings.heroAlt_el = alt_el.trim();
        settings.heroAlt_en = alt_en.trim();
      }
      await saveHomeSettings(settings);
      setHero(heroImage);
      setFile(null);
      setStatus("saved");
      setMessage("Αποθηκεύτηκε. Η αρχική σελίδα ενημερώνεται μέσα σε περίπου 5 λεπτά.");
    } catch (err) {
      console.error("Settings save error:", err);
      setStatus("error");
      setMessage("Σφάλμα κατά την αποθήκευση. Δοκιμάστε ξανά.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f6f3]">
      <AdminHeader title="Ρυθμίσεις" />
      <main className="max-w-3xl mx-auto px-6 py-10" id="main-content">
        <h2 className="text-2xl font-light text-[#2c2c2c] mb-1" style={{ fontFamily: "var(--font-serif)" }}>
          Φωτογραφία αρχικής σελίδας
        </h2>
        <p className="text-sm text-gray-500 mb-8">
          Επιλέξτε τη φωτογραφία που εμφανίζεται στην κορυφή της αρχικής σελίδας, π.χ. ανάλογα με την εποχή.
        </p>

        {message && (
          <div
            role="alert"
            className={`p-4 rounded-lg text-sm mb-6 ${status === "saved" ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"}`}
          >
            {message}
          </div>
        )}

        <form onSubmit={save} className="space-y-8">
          <fieldset disabled={status === "loading"}>
            <legend className="form-label mb-3">Έτοιμες φωτογραφίες</legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {HERO_PRESETS.map((p) => {
                const checked = !isCustom && hero === `preset:${p.id}`;
                return (
                  <label
                    key={p.id}
                    className={`block cursor-pointer border-2 bg-white ${checked ? "border-[#c69d53]" : "border-gray-200"}`}
                  >
                    <input
                      type="radio"
                      name="hero"
                      className="sr-only"
                      checked={checked}
                      onChange={() => {
                        setHero(`preset:${p.id}`);
                        setFile(null);
                        setPreview(null);
                      }}
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} alt="" className="w-full h-28 object-cover" />
                    <span className="block p-3 text-sm text-[#2c2c2c]">{p.label_el}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="form-label mb-1">Ή ανεβάστε δική σας φωτογραφία</legend>
            <p className="text-xs text-gray-500">
              JPG, PNG ή WebP έως 5MB. Προτιμήστε οριζόντια φωτογραφία, τουλάχιστον 1600 px πλάτος.
            </p>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} aria-label="Δική σας φωτογραφία" />
            {(preview || hero.startsWith("https://")) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview ?? hero} alt="Προεπισκόπηση" className="w-full max-w-md h-40 object-cover border" />
            )}
            {isCustom && (
              <>
                <div>
                  <label htmlFor="alt_el" className="form-label">Περιγραφή φωτογραφίας (Ελληνικά)</label>
                  <input id="alt_el" className="form-input" value={alt_el} onChange={(e) => setAltEl(e.target.value)} maxLength={200} />
                </div>
                <div>
                  <label htmlFor="alt_en" className="form-label">Περιγραφή φωτογραφίας (Αγγλικά)</label>
                  <input id="alt_en" className="form-input" value={alt_en} onChange={(e) => setAltEn(e.target.value)} maxLength={200} />
                </div>
              </>
            )}
          </fieldset>

          <button type="submit" disabled={status === "saving" || status === "loading"} className="btn btn-gold text-xs uppercase tracking-widest font-medium">
            {status === "saving" ? "Αποθήκευση…" : "Αποθήκευση"}
          </button>
        </form>
      </main>
    </div>
  );
}
