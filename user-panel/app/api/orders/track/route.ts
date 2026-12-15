import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "../../../lib/db";
import { ensureSchema } from "../../../lib/migrate";
import { clientIp, isLimited } from "../../../lib/rate-limit";

export async function POST(request: Request) {
  if (isLimited(`track:${clientIp(request)}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json({ message: "Too many attempts. Try again shortly." }, { status: 429 });
  }
  const body = await request.json();
  const id = Number(String(body.orderId ?? "").replace(/\D/g, "").replace(/^0+/, "") || 0);
  const phone = String(body.phone ?? "").replace(/[\s-]/g, "").replace(/^\+?88/, "");
  if (!id || !phone) return NextResponse.json({ message: "Enter your order number and phone." }, { status: 400 });
  const db = await getDb();
  if (!db) return NextResponse.json({ message: "Tracking is unavailable right now." }, { status: 503 });
  await ensureSchema(db);
  const [orders] = await db.execute<RowDataPacket[]>(
    `SELECT id, status, payment_method, payment_status, tracking_code, total, delivery_charge,
            discount_amount, subtotal, city, created_at, phone FROM orders WHERE id = ? LIMIT 1`,
    [id],
  );
  const order = orders[0];
  // Same message for "not found" and "wrong phone" so order numbers can't be probed.
  if (!order || String(order.phone ?? "").replace(/^\+?88/, "") !== phone) {
    return NextResponse.json({ message: "No order matches those details." }, { status: 404 });
  }
  const [items] = await db.execute<RowDataPacket[]>(
    "SELECT product_name, quantity, unit_price, variant FROM order_items WHERE order_id = ?",
    [id],
  );
  const { phone: _phone, ...safe } = order;
  void _phone;
  return NextResponse.json({ data: { ...safe, items } });
}
