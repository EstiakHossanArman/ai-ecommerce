import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "../../../lib/db";
import { ensureSchema } from "../../../lib/migrate";
import { hashPassword } from "../../../lib/password";

export async function POST(request: Request) {
  const body = await request.json();
  const token = String(body.token ?? "");
  const password = String(body.password ?? "");
  if (!/^[a-f0-9]{64}$/.test(token) || password.length < 8 || password.length > 128) {
    return NextResponse.json({ message: "Use a password of 8–128 characters." }, { status: 400 });
  }
  const db = await getDb();
  if (!db) return NextResponse.json({ message: "Unavailable." }, { status: 503 });
  await ensureSchema(db);
  const hash = createHash("sha256").update(token).digest("hex");
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT id FROM customers WHERE reset_token_hash = ? AND reset_expires > NOW() LIMIT 1",
    [hash],
  );
  if (!rows[0]) return NextResponse.json({ message: "This reset link is invalid or has expired." }, { status: 400 });
  await db.execute(
    "UPDATE customers SET password_hash = ?, reset_token_hash = NULL, reset_expires = NULL WHERE id = ?",
    [await hashPassword(password), rows[0].id],
  );
  return NextResponse.json({ ok: true });
}
