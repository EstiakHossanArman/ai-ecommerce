import { getDb } from "../../../../lib/db";
import { ensureSchema } from "../../../../lib/migrate";

const cell = (value) => {
  let text = String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = `'${text}`; // neutralise spreadsheet formula injection
  return `"${text.replace(/"/g, '""')}"`;
};

export async function GET() {
  const db = getDb();
  if (!db) return new Response("Database not configured", { status: 503 });
  await ensureSchema(db);
  const [rows] = await db.query(
    `SELECT id, created_at, customer_name, email, phone, address, city, postcode, subtotal,
            delivery_charge, discount_amount, total, payment_method, payment_status, payment_ref, status, tracking_code
     FROM orders ORDER BY created_at DESC`,
  );
  const header = ["Order", "Date", "Customer", "Email", "Phone", "Address", "City", "Postcode", "Subtotal", "Delivery", "Discount", "Total", "Payment", "Payment status", "Transaction ID", "Status", "Tracking"];
  const lines = rows.map((r) =>
    [`#NM-${String(r.id).padStart(4, "0")}`, new Date(r.created_at).toISOString(), r.customer_name, r.email, r.phone, r.address, r.city, r.postcode, r.subtotal, r.delivery_charge, r.discount_amount, r.total, r.payment_method, r.payment_status, r.payment_ref, r.status, r.tracking_code].map(cell).join(","),
  );
  return new Response("\uFEFF" + [header.map(cell).join(","), ...lines].join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="orders.csv"' },
  });
}
