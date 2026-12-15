import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { ensureSchema } from "../../../lib/migrate";
import { esc, sendMail } from "../../../lib/mailer";
import { logActivity } from "../../../lib/activity";

const allowedStatuses = new Set([
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "return_requested",
  "returned",
  "refunded",
]);
const paymentStatuses = new Set(["pending", "paid", "failed", "refund_required", "refunded"]);

export async function GET(request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Order management requires a configured database." },
      { status: 503 },
    );
  }
  await ensureSchema(db);
  const wanted = Number(new URL(request.url).searchParams.get("id"));
  if (Number.isInteger(wanted) && wanted > 0) {
    const [[order]] = await db.query("SELECT * FROM orders WHERE id = ?", [wanted]);
    if (!order) return NextResponse.json({ message: "Order not found." }, { status: 404 });
    const [items] = await db.query("SELECT product_name, quantity, unit_price, variant FROM order_items WHERE order_id = ?", [wanted]);
    return NextResponse.json({ data: { ...order, items } });
  }
  const [rows] = await db.query(
    `SELECT id, CONCAT('#NM-', LPAD(id, 4, '0')) AS orderNumber,
            customer_name AS customer, email, phone, address, city, postcode, payment_ref, note,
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
  let trackingCode = String(body.tracking_code ?? "").trim();
  const keepTracking = body.tracking_code === undefined;
  const paymentStatus = body.payment_status ? String(body.payment_status).toLowerCase() : null;
  if (
    !Number.isInteger(id) ||
    id < 1 ||
    !allowedStatuses.has(status) ||
    trackingCode.length > 100 ||
    (paymentStatus && !paymentStatuses.has(paymentStatus))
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

  await ensureSchema(db);
  let notify = null;
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [orders] = await connection.execute(
      "SELECT id, status, payment_method, payment_status, email, customer_name, tracking_code FROM orders WHERE id = ? FOR UPDATE",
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
    if (keepTracking) trackingCode = orders[0].tracking_code ?? "";
    if (previousStatus === "cancelled" && status !== "cancelled") {
      await connection.rollback();
      return NextResponse.json(
        { message: "A cancelled order cannot be reopened." },
        { status: 409 },
      );
    }
    if ((status === "cancelled" || status === "returned" || status === "refunded") && !("cancelled returned refunded".includes(previousStatus))) {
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
    if (paymentStatus) {
      await connection.execute("UPDATE orders SET payment_status = ? WHERE id = ?", [paymentStatus, id]);
      await connection.execute("UPDATE payments SET status = ? WHERE order_id = ?", [paymentStatus, id]);
    }
    if (status === "refunded") {
      await connection.execute("UPDATE orders SET payment_status = 'refunded' WHERE id = ?", [id]);
      await connection.execute("UPDATE payments SET status = 'refunded' WHERE order_id = ?", [id]);
    }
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
    await logActivity(db, "order.update", `#NM-${String(id).padStart(4, "0")}: ${previousStatus} → ${status}${paymentStatus ? `, payment ${paymentStatus}` : ""}`);
    if (previousStatus !== status) notify = { email: orders[0].email, name: orders[0].customer_name };
    if (notify) {
      const ref = `#NM-${String(id).padStart(4, "0")}`;
      void sendMail(notify.email, `Your order ${ref} is now ${status.replace("_", " ")}`, `<p>Hi ${esc(notify.name)}, the status of order <b>${ref}</b> changed to <b>${esc(status.replace("_", " "))}</b>.${trackingCode ? ` Courier tracking code: <b>${esc(trackingCode)}</b>.` : ""}</p>`);
    }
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
