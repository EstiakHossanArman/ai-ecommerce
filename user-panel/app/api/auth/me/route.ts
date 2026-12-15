import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "../../../lib/db";
import { readSession } from "../../../lib/session";
import { ensureSchema } from "../../../lib/migrate";

export async function GET(request: Request) {
  const session = readSession(request, "customer");
  if (!session) {
    return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  }
  const db = await getDb();
  if (!db) {
    return NextResponse.json(
      {
        message:
          "Customer accounts are unavailable until the database is configured.",
      },
      { status: 503 },
    );
  }
  await ensureSchema(db);
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT id, name, email, phone, address, city, postcode FROM customers WHERE id = ? AND status = 'Active' LIMIT 1",
    [session.id],
  );
  if (!rows[0]) {
    return NextResponse.json(
      { message: "Customer account is inactive." },
      { status: 401 },
    );
  }
  return NextResponse.json({
    data: rows[0],
  });
}

export async function PATCH(request: Request) {
  const session = readSession(request, "customer");
  if (!session) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  const body = await request.json();
  const phone = String(body.phone ?? "").replace(/[\s-]/g, "");
  const address = String(body.address ?? "").trim().slice(0, 255);
  const city = String(body.city ?? "").trim().slice(0, 100);
  const postcode = String(body.postcode ?? "").trim().slice(0, 30);
  if (phone && !/^(?:\+?88)?01[3-9]\d{8}$/.test(phone)) {
    return NextResponse.json({ message: "Enter a valid Bangladeshi mobile number." }, { status: 400 });
  }
  const db = await getDb();
  if (!db) return NextResponse.json({ message: "Database not configured." }, { status: 503 });
  await ensureSchema(db);
  await db.execute(
    "UPDATE customers SET phone = ?, address = ?, city = ?, postcode = ? WHERE id = ?",
    [phone || null, address || null, city || null, postcode || null, session.id],
  );
  return NextResponse.json({ data: { phone, address, city, postcode } });
}
