import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "../../lib/db";
import { ensureSchema } from "../../lib/migrate";
import { readSession } from "../../lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const productId = Number(new URL(request.url).searchParams.get("productId"));
  const db = await getDb();
  if (!db || !Number.isInteger(productId)) return NextResponse.json({ data: [] });
  await ensureSchema(db);
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT id, author, rating, comment, created_at FROM product_reviews
     WHERE product_id = ? AND is_visible = TRUE ORDER BY created_at DESC LIMIT 50`,
    [productId],
  );
  return NextResponse.json({ data: rows });
}

export async function POST(request: Request) {
  const session = readSession(request, "customer");
  if (!session) return NextResponse.json({ message: "Sign in to write a review." }, { status: 401 });
  const body = await request.json();
  const productId = Number(body.productId);
  const rating = Number(body.rating);
  const comment = String(body.comment ?? "").trim();
  if (!Number.isInteger(productId) || !Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length < 3 || comment.length > 1000) {
    return NextResponse.json({ message: "Choose 1–5 stars and write a short comment." }, { status: 400 });
  }
  const db = await getDb();
  if (!db) return NextResponse.json({ message: "Reviews need a configured database." }, { status: 503 });
  await ensureSchema(db);
  const [exists] = await db.execute<RowDataPacket[]>("SELECT id FROM products WHERE id = ? AND is_active = TRUE", [productId]);
  if (!exists.length) return NextResponse.json({ message: "Product not found." }, { status: 404 });
  const [existing] = await db.execute<RowDataPacket[]>(
    "SELECT id FROM product_reviews WHERE product_id = ? AND customer_id = ?",
    [productId, session.id],
  );
  if (existing.length) return NextResponse.json({ message: "You have already reviewed this product." }, { status: 409 });
  await db.execute(
    "INSERT INTO product_reviews (product_id, customer_id, author, rating, comment) VALUES (?, ?, ?, ?, ?)",
    [productId, session.id, session.name, rating, comment],
  );
  await db.execute(
    `UPDATE products SET
       rating = (SELECT ROUND(AVG(rating), 1) FROM product_reviews WHERE product_id = ? AND is_visible = TRUE),
       reviews = (SELECT COUNT(*) FROM product_reviews WHERE product_id = ? AND is_visible = TRUE)
     WHERE id = ?`,
    [productId, productId, productId],
  );
  return NextResponse.json({ ok: true }, { status: 201 });
}
