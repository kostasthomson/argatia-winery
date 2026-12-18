"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export interface MapVineyard {
  id: string;
  anchor: string;
  name: string;
  location: string;
  elevationM: number;
  established: number;
  soil: string;
  varieties: string;
  x: number;
  y: number;
  r: number;
}

/**
 * Schematic clickable map of the three parcels. Parcels are real buttons for
 * keyboard users (Tab, Enter/Space); chips mirror the same selection so the
 * map is never the only way to choose. Details render in an aria-live panel.
 * Per-parcel articles with #anchors are rendered by the page itself.
 */
export default function VineyardMap({ vineyards }: { vineyards: MapVineyard[] }) {
  const t = useTranslations("vineyards");
  const [selected, setSelected] = useState(vineyards[0].id);

  // Open the parcel named in the URL hash (#krasna, #lakka, #xerolakos)
  useEffect(() => {
    const fromHash = () => {
      const hit = vineyards.find((v) => v.anchor === window.location.hash.slice(1));
      if (hit) setSelected(hit.id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [vineyards]);

  const current = vineyards.find((v) => v.id === selected) ?? vineyards[0];

  const onKey = (e: React.KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelected(id);
    }
  };

  return (
    <div className="grid gap-8 md:gap-12 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-start">
      <svg
        viewBox="0 0 620 700"
        role="group"
        aria-label={t("map.label")}
        className="vmap w-full h-auto bg-[#faf7f2] border border-[#e7dfd1]"
      >
        <g fill="none" stroke="#d8ccb6" strokeWidth="1.2" aria-hidden="true">
          <path d="M-20 120 C120 60 260 140 380 90 S560 40 660 80" />
          <path d="M-20 200 C110 150 250 220 390 170 S560 120 660 160" />
          <path d="M-20 290 C120 240 260 300 400 260 S560 220 660 250" />
          <path d="M-20 380 C130 340 270 400 410 360 S570 320 660 350" />
          <path d="M-20 470 C140 440 280 490 420 460 S580 420 660 450" />
          <path d="M-20 560 C150 540 290 580 430 560 S590 520 660 550" />
          <path d="M-20 650 C150 630 300 670 440 650 S600 620 660 640" />
        </g>
        <g fontSize="12" fill="#6b5d43" aria-hidden="true">
          <text x="16" y="112">{t("map.unit", { value: 550 })}</text>
          <text x="16" y="282">{t("map.unit", { value: 450 })}</text>
          <text x="16" y="462">{t("map.unit", { value: 350 })}</text>
          <text x="16" y="642">{t("map.unit", { value: 250 })}</text>
        </g>
        <g aria-hidden="true">
          {vineyards.map((v) => (
            <path key={v.id} d={`M355 395 L${v.x} ${v.y}`} stroke="#c69d53" strokeDasharray="3 6" strokeWidth="1.5" fill="none" />
          ))}
          <rect x="343" y="383" width="24" height="24" fill="#8b1538" />
          <text x="375" y="401" fontSize="14" fill="#8b1538">{t("map.winery", { value: 480 })}</text>
        </g>
        {vineyards.map((v) => (
          <g
            key={v.id}
            className={`parcel${v.id === selected ? " on" : ""}`}
            tabIndex={0}
            role="button"
            aria-pressed={v.id === selected}
            aria-label={t("map.parcel", { name: v.name, value: v.elevationM })}
            onClick={() => setSelected(v.id)}
            onKeyDown={(e) => onKey(e, v.id)}
          >
            <circle className="h" cx={v.x} cy={v.y} r={v.r} />
            <circle cx={v.x} cy={v.y} r="9" fill="#c69d53" />
            <text x={v.x + 20} y={v.y - 8} fontSize="15" fill="#2c2c2c">{v.name}</text>
          </g>
        ))}
        <text x="600" y="688" textAnchor="end" fontSize="11" fill="#6b5d43">{t("map.note")}</text>
      </svg>

      <div aria-live="polite">
        <div className="flex flex-wrap gap-2 mb-5" role="group" aria-label={t("map.group")}>
          {vineyards.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={v.id === selected}
              onClick={() => setSelected(v.id)}
              className="chip"
            >
              {v.name}
            </button>
          ))}
        </div>
        <p className="text-xs tracking-[0.1em] uppercase text-[var(--color-gold-ink)] font-medium">{current.location}</p>
        <h3 className="text-3xl mt-1 mb-4">{current.name}</h3>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[15px]">
          <div><dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">{t("elevation")}</dt><dd>{t("elevationValue", { value: current.elevationM })}</dd></div>
          <div><dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">{t("established")}</dt><dd>{current.established}</dd></div>
          <div className="col-span-2"><dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">{t("soil")}</dt><dd>{current.soil}</dd></div>
          <div className="col-span-2"><dt className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">{t("varieties")}</dt><dd>{current.varieties}</dd></div>
        </dl>
        <a href={`#${current.anchor}`} className="inline-block mt-5 text-[var(--color-gold-ink)] underline underline-offset-4">
          {t("map.more")} →
        </a>
      </div>
    </div>
  );
}
