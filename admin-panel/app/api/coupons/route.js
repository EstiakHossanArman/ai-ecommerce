import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";

function parseCoupon(body, includeStatus = false) {
  const code = String(body.code || "")
    .trim()
    .toUpperCase();
  const discount = Number(body.discount);
  const expiresAt = body.expires_at ? new Date(body.expires_at) : null;
  const status = String(body.status || "Active").trim();
  if (
    !code ||
    code.length > 40 ||
    !Number.isFinite(discount) ||
    discount <= 0 ||
    discount > 100 ||
    (expiresAt && Number.isNaN(expiresAt.getTime())) ||
    (includeStatus && !["Active", "Inactive"].includes(status))
  ) {
    return null;
  }
  return {
    code,
    discount,
    status,
    expiresAt: expiresAt
      ? expiresAt.toISOString().slice(0, 19).replace("T", " ")
      : null,
  };
}

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Coupon management requires a configured database." },
      { status: 503 },
    );
  }
  const [rows] = await db.query(
    "SELECT id, code, discount, status, expires_at FROM coupons ORDER BY created_at DESC",
  );
  return NextResponse.json({ data: rows, source: "mysql" });
}

export async function POST(request) {
  const coupon = parseCoupon(await request.json());
  if (!coupon) {
    return NextResponse.json(
      { message: "Enter a valid coupon code, discount, and expiry date." },
      { status: 400 },
    );
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Coupon management requires a configured database." },
      { status: 503 },
    );
  }
  const [existing] = await db.execute(
    "SELECT id FROM coupons WHERE code = ? LIMIT 1",
    [coupon.code],
  );
  if (existing.length) {
    return NextResponse.json(
      { message: "This coupon code already exists." },
      { status: 409 },
    );
  }
  const [result] = await db.execute(
    "INSERT INTO coupons (code, discount, status, expires_at) VALUES (?, ?, 'Active', ?)",
    [coupon.code, coupon.discount, coupon.expiresAt],
  );
  return NextResponse.json(
    {
      data: {
        id: result.insertId,
        code: coupon.code,
        discount: coupon.discount,
        expires_at: coupon.expiresAt,
        status: "Active",
      },
      source: "mysql",
    },
    { status: 201 },
  );
}

export async function PATCH(request) {
  const body = await request.json();
  const id = Number(body.id);
  const coupon = parseCoupon(body, true);
  if (!Number.isInteger(id) || id < 1 || !coupon) {
    return NextResponse.json(
      { message: "Enter valid coupon details." },
      { status: 400 },
    );
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Coupon management requires a configured database." },
      { status: 503 },
    );
  }
  const [duplicate] = await db.execute(
    "SELECT id FROM coupons WHERE code = ? AND id <> ? LIMIT 1",
    [coupon.code, id],
  );
  if (duplicate.length) {
    return NextResponse.json(
      { message: "This coupon code already exists." },
      { status: 409 },
    );
  }
  const [existing] = await db.execute(
    "SELECT id FROM coupons WHERE id = ? LIMIT 1",
    [id],
  );
  if (!existing.length) {
    return NextResponse.json({ message: "Coupon not found." }, { status: 404 });
  }
  await db.execute(
    `UPDATE coupons SET code = ?, discount = ?, expires_at = ?, status = ?
     WHERE id = ?`,
    [coupon.code, coupon.discount, coupon.expiresAt, coupon.status, id],
  );
  return NextResponse.json({
    data: { id, ...coupon },
    source: "mysql",
  });
}
