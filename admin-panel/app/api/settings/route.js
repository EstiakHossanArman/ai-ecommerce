import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { ensureSchema } from "../../../lib/migrate";
import { logActivity } from "../../../lib/activity";

const defaults = {
  store_name: "ShopMart",
  currency: "BDT",
  delivery_charge: 80,
  delivery_charge_outside: 130,
  bkash_number: "",
  nagad_number: "",
};

export async function GET() {
  const db = getDb();
  if (!db)
    return NextResponse.json(
      { message: "Store settings require a configured database." },
      { status: 503 },
    );
  await ensureSchema(db);
  const [rows] = await db.query(
    "SELECT setting_key, setting_value FROM settings",
  );
  const data = rows.reduce(
    (result, row) => ({ ...result, [row.setting_key]: row.setting_value }),
    defaults,
  );
  return NextResponse.json({ data, source: "mysql" });
}

export async function PUT(request) {
  const body = await request.json();
  const data = {
    store_name: String(body.store_name || defaults.store_name).trim(),
    currency: String(body.currency || defaults.currency)
      .trim()
      .toUpperCase(),
    delivery_charge: Number(body.delivery_charge ?? defaults.delivery_charge),
    delivery_charge_outside: Number(body.delivery_charge_outside ?? defaults.delivery_charge_outside),
    bkash_number: String(body.bkash_number ?? "").trim().slice(0, 30),
    nagad_number: String(body.nagad_number ?? "").trim().slice(0, 30),
  };
  if (
    !data.store_name ||
    !Number.isFinite(data.delivery_charge) ||
    data.delivery_charge < 0 ||
    !Number.isFinite(data.delivery_charge_outside) ||
    data.delivery_charge_outside < 0
  )
    return NextResponse.json(
      { message: "Store name and a valid delivery charge are required." },
      { status: 400 },
    );
  const db = getDb();
  if (!db)
    return NextResponse.json(
      { message: "Store settings require a configured database." },
      { status: 503 },
    );
  for (const [key, value] of Object.entries(data))
    await db.execute(
      "INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
      [key, String(value)],
    );
  await logActivity(db, "settings.update", "Store settings changed");
  return NextResponse.json({ data, source: "mysql" });
}
