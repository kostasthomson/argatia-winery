"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { SITE } from "@/lib/site";

type Kind = "visit" | "trade" | "general";
/** Maps the form chips to the API's inquiry types */
const API_TYPE: Record<Kind, string> = { visit: "visit", trade: "wholesale", general: "general" };
const KINDS: Kind[] = ["visit", "trade", "general"];
const PEOPLE = ["1–2", "3–6", "7–15", "16+"];

type Status = "idle" | "submitting" | "success" | "error" | "rate";
type Errors = Partial<Record<"name" | "email" | "message", string>>;

/**
 * Visit / trade request form. Chips choose the inquiry type and change which
 * fields are shown. Posts to /api/contact (Resend). The hidden "website" field
 * is a honeypot: humans never see it, bots fill it.
 */
export default function BookingForm({ locale }: { locale: string }) {
  const t = useTranslations("visit.form");
  const [kind, setKind] = useState<Kind>("visit");
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();

    const next: Errors = {};
    if (!get("name")) next.name = t("errRequired");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get("email"))) next.email = t("errEmail");
    const message = get("message");
    if (kind === "general" ? message.length < 10 : message.length > 0 && message.length < 10)
      next.message = t("errMessage");
    setErrors(next);
    if (Object.keys(next).length) {
      const first = (["name", "email", "message"] as const).find((k) => next[k]);
      if (first) (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType: API_TYPE[kind],
          name: get("name"),
          email: get("email"),
          phone: get("phone"),
          message,
          website: get("website"),
          ...(kind === "visit" ? { date: get("date"), people: get("people"), tourLang: get("tourLang") } : {}),
          ...(kind === "trade" ? { company: get("company"), country: get("country") } : {}),
          subject: `${t(`types.${kind}`)} (${locale})`,
        }),
      });
      setStatus(res.ok ? "success" : res.status === 429 ? "rate" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="border border-[var(--color-gold)] bg-white p-8 text-lg">
        {t("success")}
      </div>
    );
  }

  const field = "w-full border border-[#cfc4ad] bg-white px-3.5 py-2.5 text-base";
  const label = "block text-sm mb-1.5 text-[var(--color-dark)]";
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2" aria-label={t("title")}>
      <div className="sm:col-span-2">
        <p id="type-label" className={label}>{t("typeLabel")}</p>
        <div role="group" aria-labelledby="type-label" className="flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>
              {t(`types.${k}`)}
            </button>
          ))}
        </div>
      </div>

      {kind === "visit" && (
        <>
          <div>
            <label htmlFor="date" className={label}>{t("date")}</label>
            <input id="date" name="date" type="date" min={today} lang={locale} className={field} />
          </div>
          <div>
            <label htmlFor="people" className={label}>{t("people")}</label>
            <select id="people" name="people" className={field}>
              {PEOPLE.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
        </>
      )}
      {kind === "trade" && (
        <>
          <div>
            <label htmlFor="company" className={label}>{t("company")}</label>
            <input id="company" name="company" autoComplete="organization" className={field} />
          </div>
          <div>
            <label htmlFor="country" className={label}>{t("country")}</label>
            <input id="country" name="country" autoComplete="country-name" className={field} />
          </div>
        </>
      )}

      <div>
        <label htmlFor="name" className={label}>{t("name")}</label>
        <input
          id="name" name="name" autoComplete="name" required className={field}
          aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined}
        />
        {errors.name && <p id="name-err" className="form-error">{errors.name}</p>}
      </div>
      <div>
        <label htmlFor="email" className={label}>{t("email")}</label>
        <input
          id="email" name="email" type="email" autoComplete="email" required className={field}
          aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined}
        />
        {errors.email && <p id="email-err" className="form-error">{errors.email}</p>}
      </div>

      {kind === "visit" && (
        <div>
          <label htmlFor="tourLang" className={label}>{t("tourLang")}</label>
          <select id="tourLang" name="tourLang" defaultValue={locale === "el" ? "el" : "en"} className={field}>
            <option value="el">{t("langEl")}</option>
            <option value="en">{t("langEn")}</option>
          </select>
        </div>
      )}
      <div>
        <label htmlFor="phone" className={label}>{t("phone")}</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" className={field} />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="message" className={label}>{t("message")}</label>
        <textarea
          id="message" name="message" rows={5} maxLength={5000} className={field}
          aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-err" : undefined}
        />
        {errors.message && <p id="message-err" className="form-error">{errors.message}</p>}
      </div>

      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="sm:col-span-2" aria-live="polite">
        {(status === "error" || status === "rate") && (
          <p role="alert" className="mb-4 border border-red-300 bg-red-50 p-3 text-sm text-red-800">
            {status === "rate" ? t("errRate") : t("errSend", { phone: SITE.phones[0].display })}
          </p>
        )}
        <button type="submit" disabled={status === "submitting"} className="btn btn-gold text-xs uppercase tracking-widest font-medium">
          {status === "submitting" ? t("submitting") : t("submit")}
        </button>
      </div>
    </form>
  );
}
