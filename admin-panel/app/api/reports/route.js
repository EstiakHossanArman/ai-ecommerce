import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";

export async function GET() {
  const db = getDb();
  if (!db)
    return NextResponse.json(
      { message: "Sales reporting requires a configured database." },
      { status: 503 },
    );
  const [[summary]] = await db.query(`SELECT
    COALESCE(SUM(CASE WHEN payment_status = 'paid' OR status = 'delivered'
      THEN total ELSE 0 END), 0) AS revenue,
    COUNT(*) AS orders,
    COALESCE(AVG(CASE WHEN status <> 'cancelled' THEN total END), 0) AS average_order
    FROM orders WHERE status <> 'cancelled'`);
  const [[stock]] = await db.query(
    "SELECT COUNT(*) AS low_stock FROM products WHERE stock < 5 AND is_active = TRUE",
  );
  return NextResponse.json({ data: { ...summary, ...stock }, source: "mysql" });
}
