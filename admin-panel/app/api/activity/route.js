import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { ensureSchema } from "../../../lib/migrate";

export async function GET() {
  const db = getDb();
  if (!db) return NextResponse.json({ message: "Activity log requires a configured database." }, { status: 503 });
  await ensureSchema(db);
  const [rows] = await db.query("SELECT id, action, detail, created_at FROM admin_activity ORDER BY id DESC LIMIT 200");
  return NextResponse.json({ data: rows, source: "mysql" });
}
