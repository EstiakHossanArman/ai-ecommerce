import mysql from "mysql2/promise";
import crypto from "node:crypto";
import { promisify } from "node:util";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());
const scrypt = promisify(crypto.scrypt);
const { DATABASE_URL, ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD } = process.env;
if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_NAME || !ADMIN_PASSWORD) {
  throw new Error(
    "Set DATABASE_URL, ADMIN_EMAIL, ADMIN_NAME, and ADMIN_PASSWORD to provision an admin account.",
  );
}
if (ADMIN_PASSWORD.length < 12 || ADMIN_PASSWORD.length > 128) {
  throw new Error("ADMIN_PASSWORD must be between 12 and 128 characters.");
}

const email = ADMIN_EMAIL.trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error("ADMIN_EMAIL must be a valid email address.");
}

const salt = crypto.randomBytes(16).toString("hex");
const hash = await scrypt(ADMIN_PASSWORD, salt, 64);
const connection = await mysql.createConnection(DATABASE_URL);
try {
  await connection.execute(
    `INSERT INTO admin_users (name, email, password_hash, is_active)
     VALUES (?, ?, ?, TRUE)
     ON DUPLICATE KEY UPDATE name = VALUES(name),
       password_hash = VALUES(password_hash), is_active = TRUE`,
    [ADMIN_NAME.trim(), email, `${salt}:${hash.toString("hex")}`],
  );
  console.log(`Administrator ${email} is provisioned.`);
} finally {
  await connection.end();
}
