import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";

export async function GET() {
  const db = getDb();
  if (!db)
    return NextResponse.json(
      { message: "Category management requires a configured database." },
      { status: 503 },
    );
  const [rows] = await db.query(`SELECT c.id, c.name, c.is_active,
    COUNT(p.id) AS product_count FROM categories c
    LEFT JOIN products p ON p.category = c.name
    WHERE c.is_active = TRUE
    GROUP BY c.id, c.name, c.is_active ORDER BY c.name`);
  return NextResponse.json({
    data: rows.map((x) => ({
      ...x,
      status: x.is_active ? "Active" : "Inactive",
    })),
    source: "mysql",
  });
}

export async function POST(request) {
  const { name } = await request.json();
  if (!name?.trim())
    return NextResponse.json(
      { message: "Category name is required." },
      { status: 400 },
    );
  const db = getDb();
  if (!db)
    return NextResponse.json(
      { message: "Category management requires a configured database." },
      { status: 503 },
    );
  const [existing] = await db.execute(
    "SELECT id FROM categories WHERE name = ? LIMIT 1",
    [name.trim()],
  );
  if (existing.length)
    return NextResponse.json(
      { message: "This category already exists." },
      { status: 409 },
    );
  const [result] = await db.execute(
    "INSERT INTO categories (name, is_active) VALUES (?, 1)",
    [name.trim()],
  );
  return NextResponse.json(
    {
      data: {
        id: result.insertId,
        name: name.trim(),
        product_count: 0,
        status: "Active",
      },
      source: "mysql",
    },
    { status: 201 },
  );
}
