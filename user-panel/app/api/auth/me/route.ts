import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "../../../lib/db";
import { readSession } from "../../../lib/session";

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
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT id, name, email FROM customers WHERE id = ? AND status = 'Active' LIMIT 1",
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
