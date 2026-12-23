"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { useFeedback } from "@/components/admin/feedback";

/** State of one editor: value, field errors and "has unsaved changes". */
export function useEditor<T extends object>(initial: T) {
  const { setDirty } = useFeedback();
  const [value, setValue] = useState<T>(initial);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dirty = useMemo(() => JSON.stringify(value) !== baseline, [value, baseline]);

  useEffect(() => {
    setDirty(dirty);
    return () => setDirty(false);
  }, [dirty, setDirty]);

  function set<K extends keyof T>(key: K, v: T[K]) {
    setValue((p) => ({ ...p, [key]: v }));
    setErrors((e) => {
      if (!(key in e)) return e;
      const rest = { ...e };
      delete rest[key as string];
      return rest;
    });
  }

  /** Show errors and move to the first one. Returns true when there are none. */
  function check(found: Record<string, string>): boolean {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (!first) return true;
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`[data-field="${first}"]`);
      el?.scrollIntoView({ block: "center" });
      el?.querySelector<HTMLElement>("input, textarea, select, button")?.focus({ preventScroll: true });
    });
    return false;
  }

  function reset(v: T) {
    setValue(v);
    setBaseline(JSON.stringify(v));
  }

  return { value, set, errors, check, dirty, reset };
}

/** What the field components need from useEditor, whatever the item type. */
export interface FormLike {
  value: object;
  errors: Record<string, string>;
  set: (key: never, value: never) => void;
}
const read = (form: FormLike, key: string) => (form.value as Record<string, unknown>)[key];
const write = (form: FormLike, key: string, v: unknown) => form.set(key as never, v as never);

export function Section({
  id,
  title,
  description,
  children,
}: {
  id?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const headingId = useId();
  return (
    <section id={id} className="adm-card adm-section" aria-labelledby={headingId}>
      <header>
        <h2 id={headingId}>{title}</h2>
        {description && <p>{description}</p>}
      </header>
      <div className="adm-stack">{children}</div>
    </section>
  );
}

interface FieldProps {
  name?: string;
  label: string;
  lang?: "EL" | "EN";
  optional?: boolean;
  hint?: string;
  error?: string;
  children: (a: { id: string; "aria-invalid"?: true; "aria-describedby"?: string }) => React.ReactNode;
}

export function Field({ name, label, lang, optional, hint, error, children }: FieldProps) {
  const id = useId();
  const described = [error && `${id}-e`, hint && `${id}-h`].filter(Boolean).join(" ") || undefined;
  return (
    <div data-field={name}>
      <label className="adm-label" htmlFor={id}>
        {label}
        {lang && <span className="adm-lang">{lang}</span>}
        {optional && <span className="opt">προαιρετικό</span>}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": described })}
      {hint && <p id={`${id}-h`} className="adm-hint">{hint}</p>}
      {error && <p id={`${id}-e`} className="adm-error" role="alert">{error}</p>}
    </div>
  );
}

interface TextProps {
  form: FormLike;
  k: string;
  label: string;
  lang?: "EL" | "EN";
  hint?: string;
  optional?: boolean;
  rows?: number;
  placeholder?: string;
  maxLength?: number;
  /** Store null instead of "" when empty */
  nullable?: boolean;
}

export function Text({ form, k, label, lang, hint, optional, rows, placeholder, maxLength, nullable }: TextProps) {
  const value = (read(form, k) as string | null) ?? "";
  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    write(form, k, nullable && e.target.value.trim() === "" ? null : e.target.value);
  return (
    <Field name={k} label={label} lang={lang} hint={hint} optional={optional} error={form.errors[k]}>
      {(a) =>
        rows ? (
          <textarea {...a} className="adm-input" style={{ minHeight: `calc(${rows} * 1.55em + 1.3rem)` }} rows={rows} value={value} onChange={onChange} placeholder={placeholder} maxLength={maxLength} />
        ) : (
          <input {...a} className="adm-input" value={value} onChange={onChange} placeholder={placeholder} maxLength={maxLength} />
        )
      }
    </Field>
  );
}

/** Greek and English versions of one text, side by side (`k_el`, `k_en`). */
export function Bilingual({ k, hint, optional, ...rest }: Omit<TextProps, "lang" | "placeholder">) {
  return (
    <div className="adm-pair">
      <Text {...rest} k={`${k}_el`} lang="EL" optional={optional} hint={hint} />
      <Text {...rest} k={`${k}_en`} lang="EN" placeholder="Κενό: μπαίνει το ελληνικό" />
    </div>
  );
}

/** Number that accepts the Greek decimal comma and can be left empty (null). */
export function NumberField({
  form,
  k,
  label,
  hint,
  optional,
  unit,
}: {
  form: FormLike;
  k: string;
  label: string;
  hint?: string;
  optional?: boolean;
  unit?: string;
}) {
  const stored = read(form, k) as number | null;
  // Keep what is typed ("13,") while the stored value is a number
  const [text, setText] = useState(stored === null || stored === undefined ? "" : String(stored).replace(".", ","));
  const parse = (t: string) => (t.trim() === "" ? null : Number(t.trim().replace(",", ".")));
  const invalid = Number.isNaN(parse(text));
  return (
    <Field name={k} label={label} hint={hint} optional={optional} error={invalid ? "Γράψτε μόνο αριθμό." : form.errors[k]}>
      {(a) => (
        <div className="flex items-center gap-2">
          <input
            {...a}
            className="adm-input"
            inputMode="decimal"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              write(form, k, parse(e.target.value));
            }}
          />
          {unit && <span className="text-[var(--a-soft)]">{unit}</span>}
        </div>
      )}
    </Field>
  );
}

/** List of short texts (grape varieties, rootstocks): Enter or comma adds one. */
export function Tags({ form, k, label, lang, hint, optional }: Omit<TextProps, "rows">) {
  const items = (read(form, k) as string[]) ?? [];
  const [draft, setDraft] = useState("");
  const add = (text: string) => {
    const next = text.split(",").map((x) => x.trim()).filter((x) => x && !items.includes(x));
    if (next.length) write(form, k, [...items, ...next]);
    setDraft("");
  };
  return (
    <Field name={k} label={label} lang={lang} optional={optional} hint={hint} error={form.errors[k]}>
      {(a) => (
        <div className="adm-tags">
          {items.map((x) => (
            <span key={x}>
              {x}
              <button type="button" aria-label={`Αφαίρεση: ${x}`} onClick={() => write(form, k, items.filter((i) => i !== x))}>
                ×
              </button>
            </span>
          ))}
          <input
            {...a}
            value={draft}
            placeholder={items.length ? "" : "Γράψτε και πατήστε Enter"}
            onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setDraft(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add(draft);
              } else if (e.key === "Backspace" && !draft && items.length) {
                write(form, k, items.slice(0, -1));
              }
            }}
            onBlur={() => draft.trim() && add(draft)}
          />
        </div>
      )}
    </Field>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  hideLabel,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hideLabel?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={hideLabel ? label : undefined}
      className="adm-switch"
      onClick={() => onChange(!checked)}
    >
      <i aria-hidden="true" />
      {!hideLabel && <span>{label}</span>}
    </button>
  );
}

/** Pick any number of options. */
export function Choices({
  form,
  k,
  label,
  hint,
  options,
}: {
  form: FormLike;
  k: string;
  label: string;
  hint?: string;
  options: { id: string; label: string }[];
}) {
  const chosen = (read(form, k) as string[] | null) ?? [];
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} data-field={k}>
      <p id={labelId} className="adm-label">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className="adm-choice"
            aria-pressed={chosen.includes(o.id)}
            onClick={() =>
              write(form, k, chosen.includes(o.id) ? chosen.filter((x) => x !== o.id) : [...chosen, o.id])
            }
          >
            {o.label}
          </button>
        ))}
      </div>
      {hint && <p className="adm-hint">{hint}</p>}
    </div>
  );
}
