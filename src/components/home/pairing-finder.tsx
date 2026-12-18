"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export interface FinderWine {
  id: string;
  name: string;
  tags: string[];
}

/** Pairing finder: pick what you are eating, matching wines are named and highlighted. */
export default function PairingFinder({ wines, tags }: { wines: FinderWine[]; tags: string[] }) {
  const t = useTranslations("finder");
  const [active, setActive] = useState<string | null>(null);

  const hits = active ? wines.filter((w) => w.tags.includes(active)) : [];

  const select = (tag: string) => {
    const next = active === tag ? null : tag;
    setActive(next);
    // Highlight matching cards (cards carry data-wine-id); no re-render of the server list needed.
    document.querySelectorAll<HTMLElement>("[data-wine-id]").forEach((el) => {
      const hit = next ? wines.find((w) => w.id === el.dataset.wineId)?.tags.includes(next) : null;
      el.classList.toggle("opacity-40", next !== null && !hit);
      el.classList.toggle("ring-2", !!hit);
      el.classList.toggle("ring-[var(--color-gold)]", !!hit);
    });
  };

  return (
    <div className="mt-7" role="group" aria-label={t("label")}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="font-serif-display text-xl mr-1.5">{t("question")}</span>
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            aria-pressed={active === tag}
            onClick={() => select(tag)}
            className={`min-h-10 px-4 border rounded-full text-sm cursor-pointer transition-colors ${active === tag ? "bg-[var(--color-dark)] text-white border-[var(--color-dark)]" : "bg-white border-[#e7dfd1] text-[var(--color-dark)] hover:border-[var(--color-gold)]"}`}
          >
            {t(`tags.${tag}`)}
          </button>
        ))}
      </div>
      <p className="min-h-6 mt-2.5 text-[14.5px] text-[var(--color-gold-ink)]" aria-live="polite">
        {hits.length > 0 ? t("suggest", { names: hits.map((w) => w.name).join(", ") }) : ""}
      </p>
    </div>
  );
}
