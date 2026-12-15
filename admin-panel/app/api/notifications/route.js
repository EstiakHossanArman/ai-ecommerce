import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { ensureSchema } from "../../../lib/migrate";

const code = (id) => `#NM-${String(id).padStart(4, "0")}`;

// Work that needs attention right now, derived from live data.
async function currentItems(db) {
  const [orders] = await db.query(
    `SELECT id, customer_name, total, status, payment_method, payment_status, created_at
       FROM orders
      WHERE status IN ('pending', 'return_requested')
         OR (payment_status = 'pending' AND payment_method IN ('bkash', 'nagad'))
      ORDER BY created_at DESC LIMIT 100`,
  );
  const [stock] = await db.query(
    "SELECT id, name, stock FROM products WHERE is_active = TRUE AND stock < 5 ORDER BY stock ASC, name LIMIT 50",
  );
  const items = [];
  for (const o of orders) {
    const status = String(o.status).toLowerCase();
    const money = `৳${Number(o.total).toFixed(2)}`;
    if (status === "return_requested") items.push({ key: `return-${o.id}`, type: "returns", title: `Return requested ${code(o.id)}`, body: `${o.customer_name} · ${money}`, href: "/orders", at: o.created_at });
    else if (status === "pending") items.push({ key: `order-${o.id}`, type: "orders", title: `New order ${code(o.id)}`, body: `${o.customer_name} · ${money} · ${o.payment_method}`, href: "/orders", at: o.created_at });
    if (String(o.payment_status).toLowerCase() === "pending" && ["bkash", "nagad"].includes(String(o.payment_method).toLowerCase()))
      items.push({ key: `payment-${o.id}`, type: "payments", title: `Verify ${o.payment_method} payment ${code(o.id)}`, body: `${o.customer_name} · ${money}`, href: "/orders", at: o.created_at });
  }
  for (const p of stock)
    items.push({ key: `stock-${p.id}-${p.stock === 0 ? "out" : "low"}`, type: "stock", title: p.stock === 0 ? `${p.name} is out of stock` : `Low stock: ${p.name}`, body: `${p.stock} left`, href: "/inventory", at: null });
  return items;
}

// Syncs current work into admin_notifications (history + shared read state) and returns the history.
export async function GET() {
  const db = getDb();
  if (!db) return NextResponse.json({ data: [], source: "none" });
  await ensureSchema(db);
  const items = await currentItems(db);
  for (const n of items) {
    await db.execute(
      `INSERT INTO admin_notifications (ref_key, type, title, body, href, created_at)
       VALUES (?, ?, ?, ?, ?, COALESCE(?, NOW()))
       ON DUPLICATE KEY UPDATE
         created_at = IF(resolved = 1, NOW(), created_at),
         is_read = IF(resolved = 1, 0, is_read),
         resolved = 0, title = VALUES(title), body = VALUES(body)`,
      [n.key, n.type, n.title, n.body, n.href, n.at],
    );
  }
  const keys = items.map((n) => n.key);
  if (keys.length) await db.query("UPDATE admin_notifications SET resolved = 1 WHERE resolved = 0 AND ref_key NOT IN (?)", [keys]);
  else await db.query("UPDATE admin_notifications SET resolved = 1 WHERE resolved = 0");
  const [rows] = await db.query(
    "SELECT ref_key AS id, type, title, body, href, is_read AS `read`, resolved, created_at AS at FROM admin_notifications ORDER BY created_at DESC, id DESC LIMIT 200",
  );
  return NextResponse.json({ data: rows.map((r) => ({ ...r, read: Boolean(r.read), resolved: Boolean(r.resolved) })), source: "mysql" });
}

export async function PATCH(request) {
  const body = await request.json();
  const db = getDb();
  if (!db) return NextResponse.json({ message: "Notifications require a configured database." }, { status: 503 });
  await ensureSchema(db);
  if (body.all) await db.query("UPDATE admin_notifications SET is_read = 1 WHERE is_read = 0");
  else if (Array.isArray(body.ids) && body.ids.length) await db.query("UPDATE admin_notifications SET is_read = 1 WHERE ref_key IN (?)", [body.ids.map(String)]);
  else return NextResponse.json({ message: "Provide ids or all." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
