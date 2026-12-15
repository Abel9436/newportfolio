import { neon } from "@neondatabase/serverless";

// Saves newsletter sign-ups to the subscribers table. No confirmation email is sent.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }

  // Honeypot: people never see this field, bots fill it in.
  if (String(body.website ?? "")) return Response.json({ ok: true });

  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 120);
  if (!EMAIL.test(email)) return Response.json({ error: "invalid" }, { status: 422 });

  try {
    const sql = neon(process.env.DATABASE_URL!);
    // Already subscribed counts as success, so the form never reveals who is on the list.
    await sql`INSERT INTO subscribers (email) VALUES (${email}) ON CONFLICT (email) DO NOTHING`;
  } catch {
    return Response.json({ error: "save-failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
