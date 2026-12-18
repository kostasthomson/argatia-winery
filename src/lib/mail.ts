import { SITE } from "@/lib/site";

export type SendResult = "sent" | "dry-run" | "unconfigured" | "failed";

export interface MailInput {
  to?: string | string[];
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

/**
 * Send an email through Resend's REST API (no SDK).
 * Env: RESEND_API_KEY, CONTACT_TO_EMAIL (default recipient), CONTACT_FROM_EMAIL (sender),
 * RESEND_API_URL (tests only). Without a key: dev logs a dry run, production reports "unconfigured".
 */
export async function sendMail(m: MailInput): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = m.to ?? process.env.CONTACT_TO_EMAIL?.split(",").map((x) => x.trim());
  if (!apiKey || !to) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[mail] RESEND_API_KEY / recipient not set: dry run", { subject: m.subject });
      return "dry-run";
    }
    console.error("[mail] email is not configured (RESEND_API_KEY, CONTACT_TO_EMAIL)");
    return "unconfigured";
  }

  const from = process.env.CONTACT_FROM_EMAIL ?? `${SITE.name.en} <onboarding@resend.dev>`;
  try {
    const res = await fetch(process.env.RESEND_API_URL ?? "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to,
        reply_to: m.replyTo,
        subject: m.subject.replace(/[\r\n]+/g, " ").trim(),
        text: m.text,
        html: m.html,
      }),
    });
    if (!res.ok) {
      console.error("[mail] Resend rejected the message", res.status, await res.text());
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error("[mail] Resend request failed", err);
    return "failed";
  }
}
