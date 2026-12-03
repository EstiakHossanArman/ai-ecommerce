import { NextResponse } from "next/server";
import { getDb } from "../../lib/db";

export async function POST(request: Request) {
  const body = await request.json();
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  if (email.length > 180 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { message: "Enter a valid email address." },
      { status: 400 },
    );
  }
  const db = await getDb();
  if (!db) {
    return NextResponse.json(
      {
        message:
          "Newsletter signup is unavailable until the database is configured.",
      },
      { status: 503 },
    );
  }
  await db.execute(
    "INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)",
    [email],
  );
  return NextResponse.json({ success: true });
}
