"use client";

import { useState } from "react";
import useSWR from "swr";
import { announce } from "@/components/admin/announce";
import { useFeedback } from "@/components/admin/feedback";
import { Bilingual, Section, useEditor } from "@/components/admin/fields";
import { ImageDrop } from "@/components/admin/image-field";
import PageHeader from "@/components/admin/page-header";
import { STORAGE_PATHS } from "@/lib/constants";
import { HERO_PRESETS, type HomeSettings } from "@/lib/hero";
import { getHomeSettings, saveHomeSettings } from "@/lib/settings";
import { uploadImage } from "@/lib/storage";

export default function SettingsPage() {
  const { data, error, isLoading, mutate } = useSWR("home-settings", getHomeSettings, { revalidateOnFocus: false });
  return (
    <>
      <PageHeader title="Φωτογραφία αρχικής" lead="Η μεγάλη φωτογραφία στην κορυφή της αρχικής σελίδας. Αλλάξτε την με την εποχή." />
      {isLoading ? (
        <div className="adm-skeleton h-64" aria-label="Φόρτωση" />
      ) : error ? (
        <div className="adm-card p-8">
          <p>Οι ρυθμίσεις δεν φορτώθηκαν. Ελέγξτε τη σύνδεσή σας.</p>
          <button type="button" className="adm-btn mt-4" onClick={() => mutate()}>Δοκιμή ξανά</button>
        </div>
      ) : (
        <HeroForm saved={data ?? null} onSaved={(s) => mutate(s, { revalidate: false })} />
      )}
    </>
  );
}

function HeroForm({ saved, onSaved }: { saved: HomeSettings | null; onSaved: (s: HomeSettings) => void }) {
  const { toast } = useFeedback();
  const form = useEditor({
    /** "preset:<id>" or the https address of an uploaded photo */
    heroImage: saved?.heroImage ?? `preset:${HERO_PRESETS[0].id}`,
    heroAlt_el: saved?.heroAlt_el ?? "",
    heroAlt_en: saved?.heroAlt_en ?? "",
  });
  const [busy, setBusy] = useState<"" | "upload" | "save">("");
  const { value } = form;
  const own = value.heroImage.startsWith("https://");
  const preset = HERO_PRESETS.find((p) => `preset:${p.id}` === value.heroImage);

  async function upload(file: File) {
    setBusy("upload");
    try {
      form.set("heroImage", await uploadImage(STORAGE_PATHS.siteImages, file));
    } catch (e) {
      console.error("Hero upload failed:", e);
      toast("Η φωτογραφία δεν ανέβηκε. Δοκιμάστε ξανά ή διαλέξτε μία από τις έτοιμες.", "bad");
    } finally {
      setBusy("");
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy("save");
    try {
      const next: HomeSettings = own ? value : { heroImage: value.heroImage };
      await saveHomeSettings(next);
      form.reset(value);
      onSaved(next);
      await announce(toast, "Αποθηκεύτηκε.");
    } catch (err) {
      console.error("Settings save error:", err);
      toast("Δεν αποθηκεύτηκε. Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά.", "bad");
    } finally {
      setBusy("");
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="grid gap-5">
        <div className="adm-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={own ? value.heroImage : (preset ?? HERO_PRESETS[0]).src} alt="Η επιλεγμένη φωτογραφία" className="!w-full !max-h-[380px] !object-cover aspect-[16/7]" />
        </div>
        <Section title="Έτοιμες φωτογραφίες">
          <div className="grid gap-4 sm:grid-cols-3">
            {HERO_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={preset?.id === p.id}
                className="text-left rounded-[10px] overflow-hidden border-2 border-[var(--a-line)] aria-pressed:border-[var(--a-gold-ink)] cursor-pointer"
                onClick={() => form.set("heroImage", `preset:${p.id}`)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt="" className="w-full h-32 object-cover" loading="lazy" />
                <span className="block px-3 py-2.5">{p.label_el}</span>
              </button>
            ))}
          </div>
        </Section>
        <Section title="Δική σας φωτογραφία" description="Οριζόντια, τουλάχιστον 1600 pixel πλάτος, με ήσυχο σημείο εκεί που μπαίνει ο τίτλος.">
          <ImageDrop
            label={own ? "Αλλαγή φωτογραφίας" : "Ανεβάστε φωτογραφία"}
            busy={busy === "upload"}
            onFile={upload}
            onError={(m) => toast(m, "bad")}
          />
          {own && <Bilingual form={form} k="heroAlt" label="Περιγραφή φωτογραφίας" maxLength={200} hint="Τι δείχνει, με λίγα λόγια." />}
        </Section>
      </div>
      <div className="adm-savebar">
        <button type="submit" className="adm-btn primary" disabled={busy !== "" || !form.dirty}>
          {busy === "save" ? "Αποθήκευση…" : "Αποθήκευση"}
        </button>
        <span className="flex-1 min-w-0 leading-snug text-[14.5px] text-[var(--a-soft)]" aria-live="polite">
          {form.dirty ? "Έχετε αλλαγές" : "Χωρίς αλλαγές"}
        </span>
      </div>
    </form>
  );
}
