import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { logActivity } from "../../../lib/activity";

export async function GET() {
  const db = getDb();
  if (!db)
    return NextResponse.json(
      { message: "Inventory management requires a configured database." },
      { status: 503 },
    );
  const [rows] = await db.query(
    "SELECT id, name AS product, stock, CASE WHEN stock = 0 THEN 'Out of stock' WHEN stock < 5 THEN 'Low stock' ELSE 'In stock' END AS status FROM products WHERE is_active = TRUE ORDER BY stock ASC, name",
  );
  return NextResponse.json({ data: rows, source: "mysql" });
}

export async function PATCH(request) {
  const { id, stock } = await request.json();
  if (!id || !Number.isInteger(Number(stock)) || Number(stock) < 0)
    return NextResponse.json(
      { message: "A valid product id and stock are required." },
      { status: 400 },
    );
  const db = getDb();
  if (!db)
    return NextResponse.json(
      { message: "Inventory management requires a configured database." },
      { status: 503 },
    );
  const [existing] = await db.execute(
    "SELECT id FROM products WHERE id = ? LIMIT 1",
    [id],
  );
  if (!existing.length)
    return NextResponse.json(
      { message: "Product not found." },
      { status: 404 },
    );
  await db.execute("UPDATE products SET stock = ? WHERE id = ?", [
    Number(stock),
    id,
  ]);
  await logActivity(db, "inventory.update", `Product #${id} stock → ${Number(stock)}`);
  return NextResponse.json({
    data: { id, stock: Number(stock) },
    source: "mysql",
  });
}
