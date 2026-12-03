import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";

export async function GET() {
  const db = getDb();
  if (!db)
    return NextResponse.json(
      { message: "Payment reporting requires a configured database." },
      { status: 503 },
    );
  const [rows] =
    await db.query(`SELECT p.id, CONCAT('#NM-', LPAD(p.order_id, 4, '0')) AS order_id,
    p.method, p.amount, p.status, p.created_at FROM payments p ORDER BY p.created_at DESC LIMIT 100`);
  return NextResponse.json({ data: rows, source: "mysql" });
}
