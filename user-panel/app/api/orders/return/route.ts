import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "../../../lib/db";
import { readSession } from "../../../lib/session";

export async function POST(request: Request) {
  const session = readSession(request, "customer");
  if (!session) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  const body = await request.json();
  const id = Number(String(body.orderId ?? "").replace(/\D/g, ""));
  const db = await getDb();
  if (!db || !id) return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT status, created_at FROM orders WHERE id = ? AND customer_id = ? LIMIT 1",
    [id, session.id],
  );
  if (!rows[0]) return NextResponse.json({ message: "Order not found." }, { status: 404 });
  if (rows[0].status !== "delivered") {
    return NextResponse.json({ message: "Only delivered orders can be returned." }, { status: 409 });
  }
  const days = (Date.now() - new Date(rows[0].created_at).getTime()) / 86_400_000;
  if (days > 37) return NextResponse.json({ message: "The 30-day return window has passed." }, { status: 409 });
  await db.execute("UPDATE orders SET status = 'return_requested' WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
