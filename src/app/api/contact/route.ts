import { NextResponse, type NextRequest } from "next/server";
import { SITE } from "@/lib/site";

// ---------------------------------------------------------------------------
// In-memory rate limiting — 5 requests per IP per hour.
// Resets on server restart. For production scale, replace with Redis/Upstash.
// ---------------------------------------------------------------------------

interface RateLimitEntry {
  count: number;
  resetAt: number; // epoch ms
}

const rateLimitMap = new Map<string, RateLimitEntry>();

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

function checkRateLimit(ip: string): { allowed: boolean; retryAfter: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now >= entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfter: 0 };
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return { allowed: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true, retryAfter: 0 };
}

// Clean up expired entries hourly to prevent memory growth
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateLimitMap.entries()) {
    if (now >= entry.resetAt) rateLimitMap.delete(ip);
  }
}, RATE_LIMIT_WINDOW_MS);

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

interface ContactPayload {
  name: string;
  email: string;
  inquiryType: string;
  subject?: string;
  message: string;
  phone?: string;
  date?: string;
  people?: string;
  tourLang?: string;
  company?: string;
  country?: string;
}

const VALID_INQUIRY_TYPES = ["general", "tasting", "wholesale", "visit", "other"];
/** Request-style inquiries may omit the message; open questions may not. */
const MESSAGE_OPTIONAL_TYPES = ["visit", "wholesale", "tasting"];

const str = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

function validatePayload(
  body: unknown,
): { valid: true; data: ContactPayload } | { valid: false; errors: string[] } {
  const errors: string[] = [];

  if (!body || typeof body !== "object") {
    return { valid: false, errors: ["Invalid request body."] };
  }

  const b = body as Record<string, unknown>;
  const name = typeof b.name === "string" ? b.name.trim() : "";
  const email = typeof b.email === "string" ? b.email.trim() : "";
  const inquiryType = typeof b.inquiryType === "string" ? b.inquiryType.trim() : "";
  const subject = typeof b.subject === "string" ? b.subject.trim() : "";
  const message = typeof b.message === "string" ? b.message.trim() : "";

  if (!name || name.length > 100) errors.push("Name is required (max 100 chars).");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    errors.push("Valid email is required.");
  if (!VALID_INQUIRY_TYPES.includes(inquiryType)) errors.push("Invalid inquiry type.");
  if (subject.length > 200) errors.push("Subject max 200 chars.");
  if (message.length > 5000) errors.push("Message max 5000 chars.");
  if (!MESSAGE_OPTIONAL_TYPES.includes(inquiryType) && message.length < 10)
    errors.push("Message required (min 10 chars).");
  else if (message && message.length < 10) errors.push("Message too short (min 10 chars).");

  if (errors.length > 0) return { valid: false, errors };

  return {
    valid: true,
    data: {
      name,
      email,
      inquiryType,
      subject: subject || undefined,
      message,
      phone: str(b.phone, 40) || undefined,
      date: str(b.date, 20) || undefined,
      people: str(b.people, 20) || undefined,
      tourLang: str(b.tourLang, 20) || undefined,
      company: str(b.company, 120) || undefined,
      country: str(b.country, 80) || undefined,
    },
  };
}

// ---------------------------------------------------------------------------
// Email through Resend (plain REST call, no SDK)
// ---------------------------------------------------------------------------

const escapeHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Header values must never contain line breaks. */
const oneLine = (v: string) => v.replace(/[\r\n]+/g, " ").trim();

function buildEmail(d: ContactPayload) {
  const fields: [string, string | undefined][] = [
    ["Type", d.inquiryType],
    ["Name", d.name],
    ["Email", d.email],
    ["Phone", d.phone],
    ["Company", d.company],
    ["Country", d.country],
    ["Date", d.date],
    ["Guests", d.people],
    ["Tour language", d.tourLang],
    ["Subject", d.subject],
  ];
  const rows = fields.filter((f): f is [string, string] => !!f[1]);
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n") + (d.message ? `\n\n${d.message}` : "");
  const html =
    "<table>" +
    rows.map(([k, v]) => `<tr><th align="left">${k}</th><td>${escapeHtml(v)}</td></tr>`).join("") +
    "</table>" +
    (d.message ? `<p style="white-space:pre-wrap">${escapeHtml(d.message)}</p>` : "");
  return {
    subject: oneLine(`[Argatia website] ${d.inquiryType}: ${d.name}`),
    text,
    html,
  };
}

type SendResult = "sent" | "dry-run" | "unconfigured" | "failed";

async function sendEmail(d: ContactPayload): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[contact] RESEND_API_KEY / CONTACT_TO_EMAIL not set: dry run", {
        type: d.inquiryType,
        name: d.name,
      });
      return "dry-run";
    }
    console.error("[contact] email is not configured (RESEND_API_KEY, CONTACT_TO_EMAIL)");
    return "unconfigured";
  }

  const from = process.env.CONTACT_FROM_EMAIL ?? `${SITE.name.en} <onboarding@resend.dev>`;
  const { subject, text, html } = buildEmail(d);
  try {
    const res = await fetch(process.env.RESEND_API_URL ?? "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: to.split(",").map((x) => x.trim()), reply_to: d.email, subject, text, html }),
    });
    if (!res.ok) {
      console.error("[contact] Resend rejected the message", res.status, await res.text());
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error("[contact] Resend request failed", err);
    return "failed";
  }
}

// ---------------------------------------------------------------------------
// POST /api/contact
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest) {
  // Resolve client IP from Vercel/standard proxy headers
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "unknown";

  // Rate limit
  const rl = checkRateLimit(ip);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } },
    );
  }

  // Parse body
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON." }, { status: 400 });
  }

  // Honeypot: real users never see or fill "website". Bots get a fake success.
  if (body && typeof body === "object" && str((body as Record<string, unknown>).website, 200)) {
    return NextResponse.json({ success: true });
  }

  // Validate
  const result = validatePayload(body);
  if (!result.valid) {
    return NextResponse.json({ success: false, errors: result.errors }, { status: 422 });
  }

  const sent = await sendEmail(result.data);
  if (sent === "failed" || sent === "unconfigured") {
    return NextResponse.json(
      { success: false, error: "Message could not be sent." },
      { status: sent === "failed" ? 502 : 503 },
    );
  }

  return NextResponse.json({ success: true, dryRun: sent === "dry-run" || undefined });
}
