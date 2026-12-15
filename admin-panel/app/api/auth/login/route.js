import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { clientIp, isLimited } from "../../../../lib/rate-limit";
import {
  createAdminSession,
  isSessionConfigured,
  verifyPassword,
} from "../../../../lib/session";

export async function POST(request) {
  const body = await request.json();
  const email = String(body.email || "")
    .trim()
    .toLowerCase();
  const password = String(body.password || "");
  if (isLimited(`admin-login:${clientIp(request)}:${email}`))
    return NextResponse.json(
      { message: "Too many failed attempts. Please wait 15 minutes." },
      { status: 429 },
    );
  if (!email || !password)
    return NextResponse.json(
      { message: "Email and password are required." },
      { status: 400 },
    );
  if (!isSessionConfigured())
    return NextResponse.json(
      {
        message:
          "Admin sign-in is unavailable until SESSION_SECRET is configured.",
      },
      { status: 503 },
    );
  const db = getDb();
  if (!db)
    return NextResponse.json(
      {
        message:
          "Authentication is unavailable until the database is configured.",
      },
      { status: 503 },
    );
  const [[user]] = await db.query(
    "SELECT id, email, name, password_hash, is_active FROM admin_users WHERE email = ? LIMIT 1",
    [String(email).trim().toLowerCase()],
  );
  if (!user?.is_active || !verifyPassword(password, user.password_hash))
    return NextResponse.json(
      { message: "Invalid email or password." },
      { status: 401 },
    );
  const response = NextResponse.json({
    data: { id: user.id, email: user.email, name: user.name },
  });
  response.cookies.set("shopmart_admin_session", createAdminSession(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 8,
    path: "/",
  });
  return response;
}
