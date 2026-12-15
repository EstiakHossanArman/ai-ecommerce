import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { ensureSchema } from "../../../lib/migrate";
import { logActivity } from "../../../lib/activity";

async function recompute(db, productId) {
  await db.execute(
    `UPDATE products SET
       rating = COALESCE((SELECT ROUND(AVG(rating), 1) FROM product_reviews WHERE product_id = ? AND is_visible = TRUE), 0),
       reviews = (SELECT COUNT(*) FROM product_reviews WHERE product_id = ? AND is_visible = TRUE)
     WHERE id = ?`,
    [productId, productId, productId],
  );
}

export async function GET() {
  const db = getDb();
  if (!db) return NextResponse.json({ message: "Review moderation requires a configured database." }, { status: 503 });
  await ensureSchema(db);
  const [rows] = await db.query(
    `SELECT r.id, r.product_id, p.name AS product, r.author, r.rating, r.comment, r.is_visible, r.created_at
       FROM product_reviews r LEFT JOIN products p ON p.id = r.product_id
      ORDER BY r.created_at DESC LIMIT 300`,
  );
  return NextResponse.json({ data: rows.map((r) => ({ ...r, is_visible: Boolean(r.is_visible) })), source: "mysql" });
}

export async function PATCH(request) {
  const { id, is_visible } = await request.json();
  if (!Number.isInteger(Number(id)) || typeof is_visible !== "boolean")
    return NextResponse.json({ message: "A valid review id and visibility are required." }, { status: 400 });
  const db = getDb();
  if (!db) return NextResponse.json({ message: "Review moderation requires a configured database." }, { status: 503 });
  const [[review]] = await db.query("SELECT product_id FROM product_reviews WHERE id = ?", [id]);
  if (!review) return NextResponse.json({ message: "Review not found." }, { status: 404 });
  await db.execute("UPDATE product_reviews SET is_visible = ? WHERE id = ?", [is_visible, id]);
  await recompute(db, review.product_id);
  await logActivity(db, is_visible ? "review.show" : "review.hide", `Review #${id}`);
  return NextResponse.json({ data: { id, is_visible } });
}

export async function DELETE(request) {
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ message: "A valid review id is required." }, { status: 400 });
  const db = getDb();
  if (!db) return NextResponse.json({ message: "Review moderation requires a configured database." }, { status: 503 });
  const [[review]] = await db.query("SELECT product_id FROM product_reviews WHERE id = ?", [id]);
  if (!review) return NextResponse.json({ message: "Review not found." }, { status: 404 });
  await db.execute("DELETE FROM product_reviews WHERE id = ?", [id]);
  await recompute(db, review.product_id);
  await logActivity(db, "review.delete", `Review #${id}`);
  return NextResponse.json({ deleted: true });
}
