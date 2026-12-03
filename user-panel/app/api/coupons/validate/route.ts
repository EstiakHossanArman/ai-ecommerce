import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "../../../lib/db";

export async function POST(request: Request) {
  const body = await request.json();
  const code = String(body.code ?? "")
    .trim()
    .toUpperCase();
  const subtotal = Number(body.subtotal);
  if (!code || !Number.isFinite(subtotal) || subtotal < 0) {
    return NextResponse.json(
      { message: "Enter a coupon code and valid cart subtotal." },
      { status: 400 },
    );
  }
  const db = await getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Coupons are unavailable until the database is configured." },
      { status: 503 },
    );
  }
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT code, discount FROM coupons
     WHERE code = ? AND status = 'Active'
       AND (expires_at IS NULL OR expires_at >= NOW())
     LIMIT 1`,
    [code],
  );
  if (!rows[0]) {
    return NextResponse.json(
      { message: "This coupon is invalid or has expired." },
      { status: 404 },
    );
  }
  return NextResponse.json({
    data: {
      code: rows[0].code,
      discountAmount:
        Math.round(((subtotal * Number(rows[0].discount)) / 100) * 100) / 100,
    },
  });
}
