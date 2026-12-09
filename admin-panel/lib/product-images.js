export const MAX_IMAGES = 8;
const MAX_BYTES = 3 * 1024 * 1024;

export async function ensureImageTable(db) {
  await db.query(`CREATE TABLE IF NOT EXISTS product_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    url VARCHAR(500) NULL,
    mime VARCHAR(60) NULL,
    data MEDIUMBLOB NULL,
    position INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_product_images_product (product_id, position)
  )`);
}

export const imageUrl = (row) => row.url || `/api/product-images/${row.id}`;

export async function loadImages(db, productIds) {
  if (!productIds.length) return new Map();
  await ensureImageTable(db);
  const [rows] = await db.query(
    `SELECT id, product_id, url FROM product_images
     WHERE product_id IN (?) ORDER BY position, id`,
    [productIds],
  );
  const map = new Map();
  for (const row of rows) {
    if (!map.has(row.product_id)) map.set(row.product_id, []);
    map.get(row.product_id).push({ id: row.id, src: imageUrl(row) });
  }
  return map;
}

/** items: ordered [{id}|{dataUrl}|{url}] — first item is the main image. */
export async function syncImages(db, productId, items) {
  await ensureImageTable(db);
  const list = (Array.isArray(items) ? items : []).slice(0, MAX_IMAGES);
  const [existing] = await db.query(
    "SELECT id FROM product_images WHERE product_id = ?",
    [productId],
  );
  const owned = new Set(existing.map((row) => row.id));
  const keep = [];
  let position = 0;
  for (const item of list) {
    if (Number.isInteger(item?.id) && owned.has(item.id)) {
      await db.execute("UPDATE product_images SET position = ? WHERE id = ?", [position, item.id]);
      keep.push(item.id);
    } else if (typeof item?.dataUrl === "string") {
      const match = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(item.dataUrl);
      if (!match) continue;
      const buffer = Buffer.from(match[2], "base64");
      if (!buffer.length || buffer.length > MAX_BYTES) continue;
      const [res] = await db.execute(
        "INSERT INTO product_images (product_id, mime, data, position) VALUES (?, ?, ?, ?)",
        [productId, match[1], buffer, position],
      );
      keep.push(res.insertId);
    } else if (typeof item?.url === "string" && /^(https?:\/\/|\/)/.test(item.url)) {
      const [res] = await db.execute(
        "INSERT INTO product_images (product_id, url, position) VALUES (?, ?, ?)",
        [productId, item.url.slice(0, 500), position],
      );
      keep.push(res.insertId);
    } else continue;
    position += 1;
  }
  const remove = [...owned].filter((id) => !keep.includes(id));
  if (remove.length) await db.query("DELETE FROM product_images WHERE id IN (?)", [remove]);
  const [rows] = await db.query(
    "SELECT id, url FROM product_images WHERE product_id = ? ORDER BY position, id",
    [productId],
  );
  const images = rows.map((row) => ({ id: row.id, src: imageUrl(row) }));
  await db.execute("UPDATE products SET image = ? WHERE id = ?", [images[0]?.src || null, productId]);
  return images;
}
