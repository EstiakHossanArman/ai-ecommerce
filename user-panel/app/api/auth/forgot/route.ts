import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { ensureSchema } from "../../../lib/migrate";
import { sendMail } from "../../../lib/mailer";
import { clientIp, isLimited } from "../../../lib/rate-limit";

export async function POST(request: Request) {
  if (isLimited(`forgot:${clientIp(request)}`, 5, 15 * 60 * 1000)) {
    return NextResponse.json({ message: "Too many requests. Try again later." }, { status: 429 });
  }
  const email = String((await request.json()).email ?? "").trim().toLowerCase();
  const db = await getDb();
  const generic = NextResponse.json({ message: "If that email has an account, a reset link is on its way." });
  if (!db || !email) return generic;
  await ensureSchema(db);
  const [rows] = await db.execute("SELECT id FROM customers WHERE email = ? AND status = 'Active' LIMIT 1", [email]);
  if (!Array.isArray(rows) || !rows.length) return generic;
  const token = randomBytes(32).toString("hex");
  const hash = createHash("sha256").update(token).digest("hex");
  await db.execute(
    "UPDATE customers SET reset_token_hash = ?, reset_expires = DATE_ADD(NOW(), INTERVAL 1 HOUR) WHERE email = ?",
    [hash, email],
  );
  const origin = process.env.SITE_URL || new URL(request.url).origin;
  const link = `${origin}/reset-password?token=${token}`;
  await sendMail(email, "Reset your NextMerce password", `<p>Click to choose a new password (valid for 1 hour):</p><p><a href="${link}">${link}</a></p><p>If you didn't ask for this, ignore this email.</p>`);
  return generic;
}
