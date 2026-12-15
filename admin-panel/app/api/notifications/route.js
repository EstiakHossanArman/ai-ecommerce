import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";

// Derived from live data — no extra tables. Read/unread state is kept per-admin in the browser.
export async function GET() {
  const db = getDb();
  if (!db) return NextResponse.json({ data: [], source: "none" });
  const [orders] = await db.query(
    `SELECT id, customer_name, total, status, payment_method, payment_status, created_at
       FROM orders
      WHERE status IN ('pending', 'return_requested')
         OR (payment_status = 'pending' AND payment_method IN ('bkash', 'nagad'))
      ORDER BY created_at DESC LIMIT 30`,
  );
  const [stock] = await db.query(
    "SELECT id, name, stock FROM products WHERE is_active = TRUE AND stock < 5 ORDER BY stock ASC, name LIMIT 20",
  );
  const code = (id) => `#NM-${String(id).padStart(4, "0")}`;
  const data = [];
  for (const o of orders) {
    const status = String(o.status).toLowerCase();
    const money = `৳${Number(o.total).toFixed(2)}`;
    if (status === "return_requested") {
      data.push({ id: `return-${o.id}`, type: "returns", title: `Return requested ${code(o.id)}`, body: `${o.customer_name} · ${money}`, href: "/orders", at: o.created_at });
    } else if (status === "pending") {
      data.push({ id: `order-${o.id}`, type: "orders", title: `New order ${code(o.id)}`, body: `${o.customer_name} · ${money} · ${o.payment_method}`, href: "/orders", at: o.created_at });
    }
    if (String(o.payment_status).toLowerCase() === "pending" && ["bkash", "nagad"].includes(String(o.payment_method).toLowerCase())) {
      data.push({ id: `payment-${o.id}`, type: "payments", title: `Verify ${o.payment_method} payment ${code(o.id)}`, body: `${o.customer_name} · ${money}`, href: "/orders", at: o.created_at });
    }
  }
  for (const p of stock) {
    data.push({
      id: `stock-${p.id}-${p.stock === 0 ? "out" : "low"}`,
      type: "stock",
      title: p.stock === 0 ? `${p.name} is out of stock` : `Low stock: ${p.name}`,
      body: `${p.stock} left`,
      href: "/inventory",
      at: null,
    });
  }
  return NextResponse.json({ data, source: "mysql" });
}
