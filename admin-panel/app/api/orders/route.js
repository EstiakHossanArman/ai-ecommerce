import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";

const allowedStatuses = new Set([
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Order management requires a configured database." },
      { status: 503 },
    );
  }
  const [rows] = await db.query(
    `SELECT id, CONCAT('#NM-', LPAD(id, 4, '0')) AS orderNumber,
            customer_name AS customer, email, address, city, postcode,
            created_at AS date, subtotal, delivery_charge, discount_amount,
            total, payment_method, payment_status, tracking_code, status
     FROM orders ORDER BY created_at DESC LIMIT 200`,
  );
  return NextResponse.json({
    data: rows.map((order) => ({
      ...order,
      id: order.orderNumber,
      date: new Date(order.date).toLocaleString(),
    })),
    source: "mysql",
  });
}

export async function PATCH(request) {
  const body = await request.json();
  const rawId = String(body.id ?? "").replace(/^#NM-/i, "");
  const id = Number(rawId);
  const status = String(body.status ?? "").toLowerCase();
  const trackingCode = String(body.tracking_code ?? "").trim();
  if (
    !Number.isInteger(id) ||
    id < 1 ||
    !allowedStatuses.has(status) ||
    trackingCode.length > 100
  ) {
    return NextResponse.json(
      { message: "A valid order id, status, and tracking code are required." },
      { status: 400 },
    );
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Order management requires a configured database." },
      { status: 503 },
    );
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [orders] = await connection.execute(
      "SELECT id, status, payment_method FROM orders WHERE id = ? FOR UPDATE",
      [id],
    );
    if (!orders.length) {
      await connection.rollback();
      return NextResponse.json(
        { message: "Order not found." },
        { status: 404 },
      );
    }

    const previousStatus = String(orders[0].status).toLowerCase();
    if (previousStatus === "cancelled" && status !== "cancelled") {
      await connection.rollback();
      return NextResponse.json(
        { message: "A cancelled order cannot be reopened." },
        { status: 409 },
      );
    }
    if (status === "cancelled" && previousStatus !== "cancelled") {
      const [items] = await connection.execute(
        "SELECT product_id, quantity FROM order_items WHERE order_id = ?",
        [id],
      );
      for (const item of items) {
        await connection.execute(
          "UPDATE products SET stock = stock + ? WHERE id = ?",
          [item.quantity, item.product_id],
        );
      }
    }
    await connection.execute(
      "UPDATE orders SET status = ?, tracking_code = ? WHERE id = ?",
      [status, trackingCode || null, id],
    );
    if (status === "cancelled") {
      await connection.execute(
        "UPDATE payments SET status = 'cancelled' WHERE order_id = ? AND status = 'pending'",
        [id],
      );
      await connection.execute(
        "UPDATE payments SET status = 'refund_required' WHERE order_id = ? AND status = 'paid'",
        [id],
      );
      await connection.execute(
        "UPDATE orders SET payment_status = CASE WHEN payment_status = 'paid' THEN 'refund_required' ELSE 'cancelled' END WHERE id = ?",
        [id],
      );
    } else if (status === "delivered" && orders[0].payment_method === "cod") {
      await connection.execute(
        "UPDATE payments SET status = 'paid' WHERE order_id = ? AND status = 'pending'",
        [id],
      );
      await connection.execute(
        "UPDATE orders SET payment_status = 'paid' WHERE id = ?",
        [id],
      );
    }
    await connection.commit();
    return NextResponse.json({
      data: {
        id: `#NM-${String(id).padStart(4, "0")}`,
        status,
        tracking_code: trackingCode || null,
      },
      source: "mysql",
    });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
