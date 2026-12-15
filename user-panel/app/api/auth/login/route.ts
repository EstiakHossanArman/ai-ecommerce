import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { clientIp, isLimited } from "../../../lib/rate-limit";
import { verifyPassword } from "../../../lib/password";
import {
  createSessionToken,
  isSessionSecretConfigured,
  setSessionCookie,
} from "../../../lib/session";

export async function POST(request: Request) {
  const body = await request.json();
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  const password = String(body.password ?? "");
  if (isLimited(`login:${clientIp(request)}:${email}`)) {
    return NextResponse.json(
      { message: "Too many failed attempts. Please wait 15 minutes and try again." },
      { status: 429 },
    );
  }
  if (!email || !password) {
    return NextResponse.json(
      { message: "Email and password are required." },
      { status: 400 },
    );
  }
  if (!isSessionSecretConfigured()) {
    return NextResponse.json(
      {
        message:
          "Customer sign-in is unavailable until SESSION_SECRET is configured.",
      },
      { status: 503 },
    );
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Sign in is unavailable until the database is configured." },
      { status: 503 },
    );
  }

  const [rows] = await db.execute(
    "SELECT id, name, email, password_hash, status FROM customers WHERE email = ? LIMIT 1",
    [email],
  );
  const customer = (
    rows as Array<{
      id: number;
      name: string;
      email: string;
      password_hash: string;
      status: string;
    }>
  )[0];
  if (
    !customer ||
    customer.status !== "Active" ||
    !(await verifyPassword(password, customer.password_hash))
  ) {
    return NextResponse.json(
      { message: "Invalid email or password." },
      { status: 401 },
    );
  }

  const response = NextResponse.json({
    data: { id: customer.id, name: customer.name, email: customer.email },
  });
  setSessionCookie(
    response,
    createSessionToken(
      { id: customer.id, name: customer.name, email: customer.email },
      "customer",
    ),
    "customer",
  );
  return response;
}
