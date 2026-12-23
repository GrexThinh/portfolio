// Sends the contact form as an email through Resend. Nothing is stored or logged here.
// Needs RESEND_API_KEY and CONTACT_TO_EMAIL (see .env.example).

import { CONTACT_LIMITS as MAX, isEmail } from "@/components/portfolio/shared/contact";

const line = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== request.headers.get("host")) return fail("Request not allowed.", 403);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return fail("The message could not be read.", 400);
  // Hidden field: people leave it empty, bots fill it in.
  if (body.website) return Response.json({ ok: true });

  const name = line(body.name, MAX.name);
  const email = line(body.email, MAX.email);
  const topic = line(body.topic, MAX.topic);
  const message = typeof body.message === "string" ? body.message.trim().slice(0, MAX.message) : "";
  if (!name || !message || !isEmail(email)) return fail("Fill in your name, a valid email address and a message.", 400);

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to) {
    console.error("Contact form: RESEND_API_KEY or CONTACT_TO_EMAIL is not set.");
    return fail("The form is not available right now.", 503);
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
      to: [to],
      reply_to: email,
      subject: `Portfolio: ${topic || "New message"} (${name})`,
      text: `From: ${name} <${email}>\nAbout: ${topic || "not chosen"}\n\n${message}`,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!res?.ok) {
    console.error(`Contact form: Resend answered ${res ? res.status : "nothing"}.`);
    return fail("The message could not be sent.", 502);
  }
  return Response.json({ ok: true });
}
