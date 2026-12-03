import mysql from "mysql2/promise";
import { readFile } from "node:fs/promises";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Set DATABASE_URL before running the database migration.");
}

const ca = await readFile(new URL("../aiven-ca.pem", import.meta.url), "utf8");
const connection = await mysql.createConnection({
  uri: databaseUrl,
  ssl: {
    ca,
    rejectUnauthorized: true,
    verifyIdentity: true,
  },
});
try {
  const schema = await readFile(
    new URL("../database/schema.sql", import.meta.url),
    "utf8",
  );
  for (const statement of schema
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)) {
    await connection.query(statement);
  }

  const requiredOrderColumns = [
    ["customer_id", "INT NULL"],
    ["subtotal", "DECIMAL(10, 2) NOT NULL DEFAULT 0"],
    ["delivery_charge", "DECIMAL(10, 2) NOT NULL DEFAULT 0"],
    ["discount_amount", "DECIMAL(10, 2) NOT NULL DEFAULT 0"],
    ["coupon_code", "VARCHAR(40) NULL"],
    ["payment_method", "VARCHAR(30) NOT NULL DEFAULT 'cod'"],
    ["payment_status", "VARCHAR(30) NOT NULL DEFAULT 'pending'"],
    ["tracking_code", "VARCHAR(100) NULL"],
  ];
  let subtotalAdded = false;
  for (const [column, definition] of requiredOrderColumns) {
    const [existing] = await connection.execute(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' AND COLUMN_NAME = ?`,
      [column],
    );
    if (!existing.length) {
      await connection.query(
        `ALTER TABLE orders ADD COLUMN ${column} ${definition}`,
      );
      if (column === "subtotal") subtotalAdded = true;
    }
  }
  const requiredProductColumns = [
    ["badge", "VARCHAR(80) NULL"],
    ["is_featured", "BOOLEAN NOT NULL DEFAULT FALSE"],
  ];
  for (const [column, definition] of requiredProductColumns) {
    const [existing] = await connection.execute(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = ?`,
      [column],
    );
    if (!existing.length) {
      await connection.query(
        `ALTER TABLE products ADD COLUMN ${column} ${definition}`,
      );
    }
  }
  const requiredCustomerColumns = [
    ["password_hash", "VARCHAR(180) NOT NULL DEFAULT ''"],
    ["status", "VARCHAR(30) NOT NULL DEFAULT 'Active'"],
  ];
  for (const [column, definition] of requiredCustomerColumns) {
    const [existing] = await connection.execute(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'customers' AND COLUMN_NAME = ?`,
      [column],
    );
    if (!existing.length) {
      await connection.query(
        `ALTER TABLE customers ADD COLUMN ${column} ${definition}`,
      );
    }
  }
  if (subtotalAdded) {
    await connection.query(
      "UPDATE orders SET subtotal = total WHERE subtotal = 0 AND total > 0",
    );
  }
  console.log("Database schema is ready.");
} finally {
  await connection.end();
}
