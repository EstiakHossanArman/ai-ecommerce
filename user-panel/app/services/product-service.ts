import type { RowDataPacket } from "mysql2";
import { getDb } from "../lib/db";
import { ensureSchema } from "../lib/migrate";
import { products as demoProducts } from "../lib/products";
import type { Product } from "../types";

interface ProductRow extends RowDataPacket {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  price: number | string;
  compare_price: number | string | null;
  stock: number | null;
  rating: number | string | null;
  reviews: number | null;
  image: string | null;
  badge: string | null;
  options: string | null;
  is_featured: number | boolean;
}

function parseOptions(raw: string | null): Product["options"] {
  if (!raw) return undefined;
  try {
    const list = JSON.parse(raw) as Array<{ name: string; values: string[] }>;
    return list.filter((o) => o.name && o.values?.length);
  } catch {
    return undefined;
  }
}

function mapProduct(row: ProductRow): Product {
  return {
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    category: row.category,
    description: row.description ?? "",
    price: Number(row.price),
    ...(row.compare_price === null
      ? {}
      : { comparePrice: Number(row.compare_price) }),
    stock: row.stock === null ? undefined : Number(row.stock),
    rating: Number(row.rating ?? 0),
    reviews: Number(row.reviews ?? 0),
    image: row.image ?? "",
    badge: row.badge ?? undefined,
    featured: Boolean(row.is_featured),
    options: parseOptions(row.options),
  };
}

export async function getProducts(): Promise<Product[]> {
  const db = await getDb();
  if (!db) return demoProducts;
  await ensureSchema(db);

  const [rows] = await db.execute<ProductRow[]>(
    `SELECT id, name, slug, category, description, price,
            compare_price, stock, rating, reviews, image, badge, options, is_featured
     FROM products
     WHERE is_active = TRUE
     ORDER BY id`,
  );
  return rows.map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const db = await getDb();
  if (!db) return demoProducts.find((product) => product.slug === slug) ?? null;
  await ensureSchema(db);

  const [rows] = await db.execute<ProductRow[]>(
    `SELECT id, name, slug, category, description, price,
            compare_price, stock, rating, reviews, image, badge, options, is_featured
     FROM products
     WHERE slug = ? AND is_active = TRUE
     LIMIT 1`,
    [slug],
  );
  if (!rows[0]) return null;
  const product = mapProduct(rows[0]);
  try {
    const [images] = await db.execute<RowDataPacket[]>(
      "SELECT id, url FROM product_images WHERE product_id = ? ORDER BY position, id",
      [product.id],
    );
    const urls = images.map((row) => row.url || `/api/product-images/${row.id}`);
    product.images = urls.length ? urls : product.image ? [product.image] : [];
  } catch {
    // product_images table is created by the admin panel on first upload.
    product.images = product.image ? [product.image] : [];
  }
  return product;
}

export type ProductQuery = {
  category?: string;
  q?: string;
  min?: number;
  max?: number;
  sort?: string;
  page: number;
  pageSize: number;
};

/** Filtering, sorting and paging happen in SQL so the shop scales past a few hundred products. */
export async function searchProducts(query: ProductQuery): Promise<{ items: Product[]; total: number; categories: string[]; page: number; pageCount: number }> {
  const db = await getDb();
  const { category, q, min, max, sort, pageSize } = query;
  if (!db) {
    const needle = (q ?? "").toLowerCase();
    let list = demoProducts.filter((p) => (!category || p.category === category) && (!needle || [p.name, p.category, p.description].some((v) => v.toLowerCase().includes(needle))));
    if (min !== undefined) list = list.filter((p) => p.price >= min);
    if (max !== undefined) list = list.filter((p) => p.price <= max);
    list = [...list].sort((a, b) => (sort === "price-low" ? a.price - b.price : sort === "price-high" ? b.price - a.price : sort === "name" ? a.name.localeCompare(b.name) : Number(Boolean(b.featured)) - Number(Boolean(a.featured))));
    const pageCount = Math.max(1, Math.ceil(list.length / pageSize));
    const page = Math.min(pageCount, Math.max(1, query.page));
    return { items: list.slice((page - 1) * pageSize, page * pageSize), total: list.length, categories: Array.from(new Set(demoProducts.map((p) => p.category))).sort(), page, pageCount };
  }
  await ensureSchema(db);

  const where = ["is_active = TRUE"];
  const params: Array<string | number> = [];
  if (category) { where.push("category = ?"); params.push(category); }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    where.push("(name LIKE ? OR category LIKE ? OR description LIKE ?)");
    params.push(like, like, like);
  }
  if (min !== undefined) { where.push("price >= ?"); params.push(min); }
  if (max !== undefined) { where.push("price <= ?"); params.push(max); }
  const clause = where.join(" AND ");
  const order =
    sort === "price-low" ? "price ASC, id" : sort === "price-high" ? "price DESC, id" : sort === "name" ? "name ASC, id" : "is_featured DESC, id";

  const [[count]] = await db.execute<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM products WHERE ${clause}`, params);
  const total = Number(count.total);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pageCount, Math.max(1, query.page));
  const [rows] = await db.query<ProductRow[]>(
    `SELECT id, name, slug, category, description, price,
            compare_price, stock, rating, reviews, image, badge, options, is_featured
     FROM products WHERE ${clause} ORDER BY ${order} LIMIT ? OFFSET ?`,
    [...params, pageSize, (page - 1) * pageSize],
  );
  const [cats] = await db.execute<RowDataPacket[]>("SELECT DISTINCT category FROM products WHERE is_active = TRUE ORDER BY category");
  return { items: rows.map(mapProduct), total, categories: cats.map((c) => String(c.category)), page, pageCount };
}
