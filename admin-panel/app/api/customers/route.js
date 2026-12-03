import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";

export async function GET() {
  const db = getDb();
  if (!db)
    return NextResponse.json(
      { message: "Customer management requires a configured database." },
      { status: 503 },
    );
  const [rows] = await db.query(`SELECT c.id, c.name, c.email, c.status,
    COUNT(o.id) AS orders FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
    GROUP BY c.id, c.name, c.email, c.status ORDER BY c.created_at DESC`);
  return NextResponse.json({ data: rows, source: "mysql" });
}

export async function PATCH(request) {
  const body = await request.json();
  const id = Number(body.id);
  const status = String(body.status || "");
  if (
    !Number.isInteger(id) ||
    id < 1 ||
    !["Active", "Inactive"].includes(status)
  ) {
    return NextResponse.json(
      { message: "A valid customer id and account status are required." },
      { status: 400 },
    );
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Customer management requires a configured database." },
      { status: 503 },
    );
  }
  const [existing] = await db.execute(
    "SELECT id FROM customers WHERE id = ? LIMIT 1",
    [id],
  );
  if (!existing.length) {
    return NextResponse.json(
      { message: "Customer not found." },
      { status: 404 },
    );
  }
  await db.execute("UPDATE customers SET status = ? WHERE id = ?", [
    status,
    id,
  ]);
  return NextResponse.json({ data: { id, status }, source: "mysql" });
}
