import type { RowDataPacket } from "mysql2";
import { getDb } from "../../../lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const db = await getDb();
  if (!db || !Number.isInteger(Number(id)))
    return new Response("Not found", { status: 404 });
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT mime, data FROM product_images WHERE id = ? AND data IS NOT NULL LIMIT 1",
    [Number(id)],
  );
  if (!rows.length) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(rows[0].data as Buffer), {
    headers: {
      "Content-Type": rows[0].mime || "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
