"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

type Status = "idle" | "sending" | "done" | "invalid" | "error" | "rate";

/**
 * Footer newsletter signup (double opt-in: the visitor must click the link in
 * the confirmation email). Hidden honeypot field "website" catches bots.
 */
export default function NewsletterForm() {
  const t = useTranslations("footer.newsletter");
  const locale = useLocale();
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setStatus("invalid");

    setStatus("sending");
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, website: String(fd.get("website") ?? "") }),
      });
      setStatus(res.ok ? "done" : res.status === 429 ? "rate" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="max-w-xl">
      <h3 id="newsletter-heading" className="text-xs tracking-widest uppercase text-[var(--color-gold)] mb-3">
        {t("title")}
      </h3>
      <p className="text-sm text-gray-200 mb-4">{t("text")}</p>

      {status === "done" ? (
        <p role="status" className="text-sm text-white border border-[var(--color-gold)] p-4">{t("success")}</p>
      ) : (
        <form onSubmit={onSubmit} noValidate aria-labelledby="newsletter-heading">
          <div className="flex flex-col sm:flex-row gap-3">
            <label htmlFor="newsletter-email" className="sr-only">{t("email")}</label>
            <input
              id="newsletter-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder={t("email")}
              aria-invalid={status === "invalid"}
              aria-describedby="newsletter-msg"
              className="flex-1 bg-white text-[var(--color-dark)] px-4 py-3 text-base"
            />
            {/* Honeypot: hidden from people and assistive tech */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
            </div>
            <button
              type="submit"
              disabled={status === "sending"}
              className="btn btn-gold text-xs uppercase tracking-widest font-medium whitespace-nowrap"
            >
              {status === "sending" ? t("submitting") : t("submit")}
            </button>
          </div>
          <p id="newsletter-msg" role={status === "idle" || status === "sending" ? undefined : "alert"} className="text-sm mt-3 text-gray-200">
            {status === "invalid" && t("errInvalid")}
            {status === "error" && t("errSend")}
            {status === "rate" && t("errRate")}
            {(status === "idle" || status === "sending") &&
              t.rich("consent", {
                link: (chunks) => (
                  <Link href="/privacy" className="underline hover:text-[var(--color-gold)]">{chunks}</Link>
                ),
              })}
          </p>
        </form>
      )}
    </div>
  );
}
