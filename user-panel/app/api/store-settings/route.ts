import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "../../lib/db";

export async function GET() {
  const db = await getDb();
  if (!db) {
    return NextResponse.json(
      {
        message:
          "Store settings are unavailable until the database is configured.",
      },
      { status: 503 },
    );
  }
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT setting_value FROM settings WHERE setting_key = 'delivery_charge' LIMIT 1",
  );
  return NextResponse.json({
    data: { delivery_charge: Number(rows[0]?.setting_value ?? 80) },
  });
}
