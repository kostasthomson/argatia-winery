"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * Inline footnote with a popover. Opens on hover (desktop) and on click/tap
 * (iOS Safari does not focus buttons, so :focus-within is not enough).
 * Closes on Escape or a click outside.
 */
export default function Footnote({
  label,
  title,
  text,
}: {
  label: React.ReactNode;
  title: string;
  text: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span className="tip" ref={ref} data-open={open}>
      <button
        type="button"
        className="fn"
        aria-expanded={open}
        aria-describedby={id}
        onClick={() => setOpen((o) => !o)}
      >
        {label}
      </button>
      <span className="pop" role="tooltip" id={id}>
        <b>{title}</b>: {text}
      </span>
    </span>
  );
}
