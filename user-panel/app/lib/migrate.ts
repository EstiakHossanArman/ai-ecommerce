import type { Pool, RowDataPacket } from "mysql2/promise";

let done: Promise<void> | null = null;

async function addColumn(db: Pool, table: string, column: string, ddl: string) {
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT 1 FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ? LIMIT 1`,
    [table, column],
  );
  if (!rows.length) await db.query(`ALTER TABLE \`${table}\` ADD COLUMN ${column} ${ddl}`);
}

/** Idempotent, runs once per server process. Keep in sync with the admin panel copy. */
export function ensureSchema(db: Pool) {
  done ??= (async () => {
    await addColumn(db, "orders", "phone", "VARCHAR(30) NULL");
    await addColumn(db, "orders", "payment_ref", "VARCHAR(100) NULL");
    await addColumn(db, "orders", "note", "VARCHAR(500) NULL");
    await addColumn(db, "order_items", "variant", "VARCHAR(200) NULL");
    await addColumn(db, "products", "options", "TEXT NULL");
    for (const [column, ddl] of [
      ["phone", "VARCHAR(30) NULL"],
      ["address", "VARCHAR(255) NULL"],
      ["city", "VARCHAR(100) NULL"],
      ["postcode", "VARCHAR(30) NULL"],
      ["reset_token_hash", "VARCHAR(100) NULL"],
      ["reset_expires", "DATETIME NULL"],
    ])
      await addColumn(db, "customers", column, ddl);
    await db.query(`CREATE TABLE IF NOT EXISTS product_images (
      id INT AUTO_INCREMENT PRIMARY KEY, product_id INT NOT NULL, url VARCHAR(500) NULL,
      mime VARCHAR(60) NULL, data MEDIUMBLOB NULL, position INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX idx_product_images_product (product_id, position))`);
    await db.query(`CREATE TABLE IF NOT EXISTS product_reviews (
      id INT AUTO_INCREMENT PRIMARY KEY, product_id INT NOT NULL, customer_id INT NULL,
      author VARCHAR(160) NOT NULL, rating TINYINT NOT NULL, comment VARCHAR(1000) NOT NULL,
      is_visible BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_reviews_product (product_id, is_visible), UNIQUE KEY uq_review (product_id, customer_id))`);
    await db.query(`INSERT IGNORE INTO settings (setting_key, setting_value) VALUES
      ('delivery_charge_outside', '130'), ('bkash_number', ''), ('nagad_number', '')`);
  })().catch((error) => {
    done = null;
    throw error;
  });
  return done;
}
