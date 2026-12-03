import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { hashPassword } from "../../../lib/password";
import {
  createSessionToken,
  isSessionSecretConfigured,
  setSessionCookie,
} from "../../../lib/session";

export async function POST(request: Request) {
  const body = await request.json();
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  const password = String(body.password ?? "");

  if (
    !name ||
    name.length > 160 ||
    email.length > 180 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return NextResponse.json(
      { message: "Enter a valid name and email address." },
      { status: 400 },
    );
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json(
      { message: "Password must be between 8 and 128 characters." },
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
      {
        message:
          "Customer accounts are unavailable until the database is configured.",
      },
      { status: 503 },
    );
  }

  const [existing] = await db.execute(
    "SELECT id FROM customers WHERE email = ? LIMIT 1",
    [email],
  );
  if (Array.isArray(existing) && existing.length) {
    return NextResponse.json(
      { message: "An account with this email already exists." },
      { status: 409 },
    );
  }

  const passwordHash = await hashPassword(password);
  const [result] = await db.execute(
    "INSERT INTO customers (name, email, password_hash) VALUES (?, ?, ?)",
    [name, email, passwordHash],
  );
  const userId = Number((result as { insertId: number }).insertId);
  const response = NextResponse.json(
    { data: { id: userId, name, email } },
    { status: 201 },
  );
  setSessionCookie(
    response,
    createSessionToken({ id: userId, name, email }, "customer"),
    "customer",
  );
  return response;
}
