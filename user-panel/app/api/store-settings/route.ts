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
    "SELECT setting_key, setting_value FROM settings WHERE setting_key IN ('delivery_charge','delivery_charge_outside','bkash_number','nagad_number')",
  );
  const get = (key: string) => rows.find((row) => row.setting_key === key)?.setting_value;
  return NextResponse.json({
    data: {
      delivery_charge: Number(get("delivery_charge") ?? 80),
      delivery_charge_outside: Number(get("delivery_charge_outside") ?? 130),
      bkash_number: String(get("bkash_number") ?? ""),
      nagad_number: String(get("nagad_number") ?? ""),
    },
  });
}
