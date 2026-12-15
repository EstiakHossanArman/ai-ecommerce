import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { loadImages, syncImages } from "../../../lib/product-images";
import { ensureSchema } from "../../../lib/migrate";
import { logActivity } from "../../../lib/activity";

function validateProduct(body) {
  const name = String(body.name || "").trim();
  const category = String(body.category || "").trim();
  const price = Number(body.price);
  const comparePrice =
    body.comparePrice === "" || body.comparePrice == null
      ? null
      : Number(body.comparePrice);
  const stock = Number(body.stock ?? 0);
  if (
    !name ||
    name.length > 180 ||
    !category ||
    category.length > 80 ||
    !Number.isFinite(price) ||
    price < 0 ||
    (comparePrice !== null &&
      (!Number.isFinite(comparePrice) || comparePrice < price)) ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    return null;
  }
  return {
    name,
    category,
    price,
    comparePrice,
    stock,
    description: String(body.description || "").trim(),
    image: String(body.image || "").trim(),
    badge: String(body.badge || "").trim(),
    options: JSON.stringify(
      (Array.isArray(body.options) ? body.options : [])
        .map((o) => ({ name: String(o?.name || "").trim().slice(0, 40), values: (Array.isArray(o?.values) ? o.values : []).map((v) => String(v).trim().slice(0, 40)).filter(Boolean).slice(0, 20) }))
        .filter((o) => o.name && o.values.length)
        .slice(0, 4),
    ),
    featured:
      body.featured === true ||
      body.featured === "true" ||
      body.featured === "on",
  };
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Product management requires a configured database." },
      { status: 503 },
    );
  }
  await ensureSchema(db);
  const [rows] = await db.query(
    `SELECT id, name, slug, category, description, price, compare_price AS comparePrice,
            stock, image, badge, options,
            is_featured AS featured, is_active AS isActive, created_at
     FROM products WHERE is_active = TRUE ORDER BY created_at DESC`,
  );
  const imageMap = await loadImages(db, rows.map((row) => row.id));
  const data = rows.map((row) => ({ ...row, images: imageMap.get(row.id) || (row.image ? [{ src: row.image, url: row.image }] : []) }));
  return NextResponse.json({ data, source: "mysql" });
}

export async function POST(request) {
  const body = await request.json();
  const product = validateProduct(body);
  if (product) { const db0 = getDb(); if (db0) await ensureSchema(db0); }
  if (!product) {
    return NextResponse.json(
      { message: "Enter a valid product name, category, price, and stock." },
      { status: 400 },
    );
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Product management requires a configured database." },
      { status: 503 },
    );
  }

  const [categories] = await db.execute(
    "SELECT id FROM categories WHERE name = ? AND is_active = TRUE LIMIT 1",
    [product.category],
  );
  if (!categories.length) {
    return NextResponse.json(
      { message: "Choose an active product category." },
      { status: 400 },
    );
  }
  const baseSlug = slugify(product.name) || "product";
  let slug = baseSlug;
  const [duplicates] = await db.execute(
    "SELECT id FROM products WHERE slug = ? LIMIT 1",
    [slug],
  );
  if (duplicates.length) slug = `${baseSlug}-${Date.now()}`;

  const [result] = await db.execute(
    `INSERT INTO products
     (name, slug, category, description, price, compare_price, stock, image, badge, options, is_featured, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
    [
      product.name,
      slug,
      product.category,
      product.description,
      product.price,
      product.comparePrice,
      product.stock,
      product.image || null,
      product.badge || null,
      product.options,
      product.featured,
    ],
  );
  const images = await syncImages(db, result.insertId, body.images);
  product.image = images[0]?.src || product.image;
  await logActivity(db, "product.create", product.name);
  return NextResponse.json(
    {
      data: {
        id: result.insertId,
        ...product,
        images,
        slug,
        status: product.stock < 5 ? "Low stock" : "Active",
        isActive: 1,
      },
      source: "mysql",
    },
    { status: 201 },
  );
}

export async function PATCH(request) {
  const body = await request.json();
  const id = Number(body.id);
  const product = validateProduct(body);
  if (!Number.isInteger(id) || id < 1 || !product) {
    return NextResponse.json(
      { message: "A valid product id and product details are required." },
      { status: 400 },
    );
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Product management requires a configured database." },
      { status: 503 },
    );
  }
  const [categories] = await db.execute(
    "SELECT id FROM categories WHERE name = ? AND is_active = TRUE LIMIT 1",
    [product.category],
  );
  if (!categories.length) {
    return NextResponse.json(
      { message: "Choose an active product category." },
      { status: 400 },
    );
  }
  const [existing] = await db.execute(
    "SELECT id FROM products WHERE id = ? LIMIT 1",
    [id],
  );
  if (!existing.length) {
    return NextResponse.json(
      { message: "Product not found." },
      { status: 404 },
    );
  }
  const [result] = await db.execute(
    `UPDATE products
     SET name = ?, category = ?, description = ?, price = ?, compare_price = ?, stock = ?, image = ?,
         badge = ?, options = ?, is_featured = ?
     WHERE id = ?`,
    [
      product.name,
      product.category,
      product.description,
      product.price,
      product.comparePrice,
      product.stock,
      product.image || null,
      product.badge || null,
      product.options,
      product.featured,
      id,
    ],
  );
  const images = await syncImages(db, id, body.images);
  product.image = images[0]?.src || "";
  await logActivity(db, "product.update", `${product.name} (#${id})`);
  return NextResponse.json({
    data: {
      id,
      ...product,
      images,
      status: product.stock < 5 ? "Low stock" : "Active",
    },
    source: "mysql",
  });
}

export async function DELETE(request) {
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1) {
    return NextResponse.json(
      { message: "A valid product id is required." },
      { status: 400 },
    );
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Product management requires a configured database." },
      { status: 503 },
    );
  }
  const [result] = await db.execute(
    "UPDATE products SET is_active = FALSE WHERE id = ? AND is_active = TRUE",
    [id],
  );
  if (!result.affectedRows) {
    return NextResponse.json(
      { message: "Product not found." },
      { status: 404 },
    );
  }
  await logActivity(db, "product.delete", `Product #${id}`);
  return NextResponse.json({ deleted: true, source: "mysql" });
}
