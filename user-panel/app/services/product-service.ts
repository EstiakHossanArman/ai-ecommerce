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
