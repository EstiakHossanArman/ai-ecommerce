import mysql from "mysql2/promise";

let pool;
export function getDb() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = mysql.createPool(process.env.DATABASE_URL);
  return pool;
}
