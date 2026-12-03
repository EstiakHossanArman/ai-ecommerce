import mysql, { Pool } from "mysql2/promise";
let pool: Pool | null = null;
export async function getDb() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) pool = mysql.createPool(process.env.DATABASE_URL);
  return pool;
}
