import { STUDIO_INFO } from "@/lib/studio-data";

/**
 * POST /api/brief: delivers a /start brief by email through Resend's REST API
 * (no SDK needed). Configure in Vercel:
 *   RESEND_API_KEY  required; without it this returns 503 and the form falls
 *                   back to opening the visitor's email app
 *   BRIEF_TO        inbox to deliver to (default: the studio email)
 *   BRIEF_FROM      verified sender, e.g. "RCintel <briefs@rcintel.studio>".
 *                   Until a domain is verified in Resend, the default test
 *                   sender only delivers to the Resend account's own email.
 */

const LIMITS = { name: 120, email: 200, company: 160, notes: 5000, field: 80 } as const;
const recent = new Map<string, number[]>(); // ip -> timestamps (best effort, per instance)

function clean(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function POST(request: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ ok: false, reason: "not-configured" }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, reason: "bad-request" }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill this field.
  if (clean(body.website, 200)) return Response.json({ ok: true });

  const name = clean(body.name, LIMITS.name);
  const email = clean(body.email, LIMITS.email);
  const company = clean(body.company, LIMITS.company);
  const notes = clean(body.notes, LIMITS.notes);
  const type = clean(body.type, LIMITS.field);
  const timeline = clean(body.timeline, LIMITS.field);
  const budget = clean(body.budget, LIMITS.field);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, reason: "invalid" }, { status: 422 });
  }

  // Five briefs per address per 10 minutes is plenty for a person.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (hits.length >= 5) return Response.json({ ok: false, reason: "rate-limited" }, { status: 429 });
  recent.set(ip, [...hits, now]);

  const rows: [string, string][] = [
    ["Project type", type || "Not chosen"],
    ["Timeline", timeline || "Not given"],
    ["Budget", budget || "Not given"],
    ["Name", name],
    ["Email", email],
    ["Company or team", company || "Not given"],
  ];
  const text = [...rows.map(([k, v]) => `${k}: ${v}`), "", "What I need:", notes || "Let's talk."].join("\n");
  const html =
    `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">` +
    rows.map(([k, v]) => `<tr><td style="color:#555">${k}</td><td>${escapeHtml(v)}</td></tr>`).join("") +
    `</table><p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${escapeHtml(notes || "Let's talk.")}</p>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.BRIEF_FROM ?? "RCintel briefs <onboarding@resend.dev>",
      to: [process.env.BRIEF_TO ?? STUDIO_INFO.email],
      reply_to: email,
      subject: `Project brief: ${type || "New project"}${company ? `, ${company}` : ""}`,
      text,
      html,
    }),
  });

  if (!res.ok) {
    console.error("brief: Resend responded", res.status, await res.text().catch(() => ""));
    return Response.json({ ok: false, reason: "send-failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
