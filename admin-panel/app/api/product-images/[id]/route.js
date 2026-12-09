import { getDb } from "../../../../lib/db";

export async function GET(_request, { params }) {
  const { id } = await params;
  const db = getDb();
  if (!db || !Number.isInteger(Number(id))) return new Response("Not found", { status: 404 });
  const [rows] = await db.execute("SELECT mime, data FROM product_images WHERE id = ? AND data IS NOT NULL LIMIT 1", [Number(id)]);
  if (!rows.length) return new Response("Not found", { status: 404 });
  return new Response(rows[0].data, {
    headers: { "Content-Type": rows[0].mime || "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
