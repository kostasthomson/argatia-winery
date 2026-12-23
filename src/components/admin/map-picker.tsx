"use client";

import useSWR from "swr";
import MapContours from "@/components/vineyards/map-contours";
import { vineyardCrud } from "@/lib/content-admin";
import type { FormLike } from "@/components/admin/fields";
import type { Vineyard } from "@/types/vineyard";

const WIDTH = 620;
const HEIGHT = 700;
const clamp = (n: number, max: number) => Math.round(Math.min(max - 20, Math.max(20, n)));

/** Place the vineyard on the site's drawn map: click, or arrow keys. */
export default function MapPicker({ form }: { form: FormLike }) {
  const v = form.value as Vineyard;
  const { data } = useSWR(["content", vineyardCrud.name], () => vineyardCrud.list(), { revalidateOnFocus: false });
  const others = (data ?? []).flatMap((o) => (o.id !== v.id && o.mapPoint ? [{ id: o.id, name: o.name_el, ...o.mapPoint }] : []));
  const point = v.mapPoint;
  const set = (p: Vineyard["mapPoint"]) => form.set("mapPoint" as never, p as never);
  const place = (x: number, y: number) => set({ x: clamp(x, WIDTH), y: clamp(y, HEIGHT), r: point?.r ?? 54 });

  function onKeyDown(e: React.KeyboardEvent) {
    const step = e.shiftKey ? 40 : 10;
    const by = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!by) return;
    e.preventDefault();
    const from = point ?? { x: WIDTH / 2, y: HEIGHT / 2 };
    place(from.x + by[0], from.y + by[1]);
  }

  return (
    <div data-field="mapPoint" className="grid gap-4 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="application"
        tabIndex={0}
        aria-label="Χάρτης αμπελώνων. Τα βέλη του πληκτρολογίου μετακινούν το σημείο."
        aria-describedby="map-picker-position"
        className="w-full h-auto cursor-crosshair rounded-[10px] border border-[var(--a-line-strong)] bg-[#faf7f2]"
        onKeyDown={onKeyDown}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          place(((e.clientX - box.left) / box.width) * WIDTH, ((e.clientY - box.top) / box.height) * HEIGHT);
        }}
      >
        <MapContours />
        <g fontSize="17" fill="#6b5d43" aria-hidden="true">
          <text x="14" y="112">550 μ.</text>
          <text x="14" y="282">450 μ.</text>
          <text x="14" y="462">350 μ.</text>
          <text x="14" y="642">250 μ.</text>
        </g>
        <rect x="343" y="383" width="24" height="24" fill="#8b1538" />
        <text x="375" y="402" fontSize="19" fill="#8b1538">Οινοποιείο</text>
        {others.map((o) => (
          <g key={o.id} fill="#7d7568">
            <circle cx={o.x} cy={o.y} r="8" />
            <text x={o.x + 16} y={o.y - 8} fontSize="19">{o.name}</text>
          </g>
        ))}
        {point && (
          <g>
            <circle cx={point.x} cy={point.y} r={point.r} fill="rgba(198,157,83,.3)" stroke="#7d5f28" strokeWidth="2" />
            <circle cx={point.x} cy={point.y} r="10" fill="#7d5f28" />
            <text x={point.x + 18} y={point.y - 10} fontSize="21" fontWeight="600" fill="#2c2622">{v.name_el}</text>
          </g>
        )}
      </svg>
      <div className="grid gap-4 content-start">
        <p id="map-picker-position" aria-live="polite">
          {point
            ? "Πατήστε σε άλλο σημείο του χάρτη για να μετακινήσετε τον αμπελώνα."
            : "Πατήστε στον χάρτη εκεί που βρίσκεται ο αμπελώνας. Χωρίς σημείο, εμφανίζεται στη λίστα αλλά όχι στον χάρτη."}
        </p>
        {point && (
          <>
            <label>
              <span className="adm-label">Μέγεθος κύκλου</span>
              <input
                type="range"
                min={30}
                max={90}
                value={point.r}
                onChange={(e) => set({ ...point, r: Number(e.target.value) })}
              />
            </label>
            <button type="button" className="adm-btn justify-self-start" onClick={() => set(null)}>
              Αφαίρεση από τον χάρτη
            </button>
          </>
        )}
      </div>
    </div>
  );
}
