import { NextResponse } from "next/server";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { getDb } from "../../lib/db";
import { readSession } from "../../lib/session";
import { ensureSchema } from "../../lib/migrate";
import { esc, sendMail } from "../../lib/mailer";

type ProductRow = RowDataPacket & {
  id: number;
  name: string;
  price: string | number;
  stock: number;
};

class OrderError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function rollback(connection: PoolConnection) {
  await connection.rollback();
}

export async function GET(request: Request) {
  const session = readSession(request, "customer");
  if (!session) {
    return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json(
      {
        message:
          "Order history is unavailable until the database is configured.",
      },
      { status: 503 },
    );
  }

  await ensureSchema(db);
  const [customers] = await db.execute<RowDataPacket[]>(
    "SELECT id FROM customers WHERE id = ? AND status = 'Active' LIMIT 1",
    [session.id],
  );
  if (!customers.length) {
    return NextResponse.json(
      { message: "Customer account is inactive." },
      { status: 401 },
    );
  }

  const [orders] = await db.execute<RowDataPacket[]>(
    `SELECT id, subtotal, delivery_charge, discount_amount, total,
            payment_method, payment_status, tracking_code, status, created_at, phone
     FROM orders WHERE customer_id = ? ORDER BY created_at DESC LIMIT 100`,
    [session.id],
  );
  const ids = orders.map((order) => Number(order.id));
  const itemsByOrder = new Map<number, RowDataPacket[]>();
  if (ids.length) {
    const [items] = await db.execute<RowDataPacket[]>(
      `SELECT order_id, product_name, quantity, unit_price, variant
       FROM order_items WHERE order_id IN (${ids.map(() => "?").join(",")})`,
      ids,
    );
    for (const item of items) {
      const orderId = Number(item.order_id);
      itemsByOrder.set(orderId, [...(itemsByOrder.get(orderId) ?? []), item]);
    }
  }

  return NextResponse.json({
    data: orders.map((order) => ({
      ...order,
      items: itemsByOrder.get(Number(order.id)) ?? [],
    })),
  });
}

const orderRef = (id: number) => `#NM-${String(id).padStart(4, "0")}`;
const PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;
const METHODS = ["cod", "bkash", "nagad", "sandbox"];

export async function POST(request: Request) {
  const body = await request.json();
  const customer = body.customer ?? {};
  const name = String(customer.name ?? "").trim();
  const email = String(customer.email ?? "").trim().toLowerCase();
  const phone = String(customer.phone ?? "").replace(/[\s-]/g, "");
  const address = String(customer.address ?? "").trim();
  const city = String(customer.city ?? "").trim();
  const postcode = String(customer.postcode ?? "").trim();
  const note = String(body.note ?? "").trim().slice(0, 500);
  const method = String(body.paymentMethod ?? "cod").toLowerCase();
  const paymentRef = String(body.paymentRef ?? "").trim();
  const rawItems = body.items;

  if (
    !name || name.length > 160 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !PHONE.test(phone) ||
    !address || address.length > 255 ||
    !city || city.length > 100 ||
    !postcode || postcode.length > 30
  ) {
    return NextResponse.json(
      { message: "Enter complete delivery information with a valid Bangladeshi mobile number (01XXXXXXXXX)." },
      { status: 400 },
    );
  }
  if (
    !Array.isArray(rawItems) || rawItems.length < 1 || rawItems.length > 50 ||
    rawItems.some(
      (item: { id?: unknown; quantity?: unknown } | null) =>
        !item ||
        !Number.isInteger(Number(item.id)) || Number(item.id) < 1 ||
        !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1 || Number(item.quantity) > 99,
    )
  ) {
    return NextResponse.json({ message: "Your order contains invalid items or quantities." }, { status: 400 });
  }
  if (!METHODS.includes(method)) {
    return NextResponse.json({ message: "Choose a valid payment method." }, { status: 400 });
  }
  if ((method === "bkash" || method === "nagad") && !/^[A-Za-z0-9]{6,40}$/.test(paymentRef)) {
    return NextResponse.json({ message: "Enter the transaction ID from your bKash/Nagad payment." }, { status: 400 });
  }
  if (method === "sandbox" && process.env.NODE_ENV === "production" && process.env.PAYMENT_MODE !== "sandbox") {
    return NextResponse.json({ message: "Sandbox payments are not enabled for this deployment." }, { status: 400 });
  }

  // One order line per product + chosen option; stock is checked on the per-product total.
  const lines = new Map<string, { id: number; variant: string; quantity: number }>();
  const quantities = new Map<number, number>();
  for (const item of rawItems as Array<{ id: number; quantity: number; variant?: string }>) {
    const id = Number(item.id);
    const variant = String(item.variant ?? "").trim().slice(0, 200);
    const key = `${id}|${variant}`;
    const quantity = Number(item.quantity);
    lines.set(key, { id, variant, quantity: (lines.get(key)?.quantity ?? 0) + quantity });
    quantities.set(id, (quantities.get(id) ?? 0) + quantity);
  }
  if (Array.from(quantities.values()).some((quantity) => quantity > 99)) {
    return NextResponse.json({ message: "Maximum quantity per product is 99." }, { status: 400 });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json({ message: "Checkout is unavailable until the database is configured." }, { status: 503 });
  }
  await ensureSchema(db);

  const session = readSession(request, "customer");
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    if (session) {
      const [customers] = await connection.execute<RowDataPacket[]>(
        "SELECT id FROM customers WHERE id = ? AND status = 'Active' LIMIT 1",
        [session.id],
      );
      if (!customers.length) throw new OrderError("This customer account is inactive.", 401);
    }
    const productIds = Array.from(quantities.keys());
    const [products] = await connection.execute<ProductRow[]>(
      `SELECT id, name, price, stock FROM products
       WHERE id IN (${productIds.map(() => "?").join(",")}) AND is_active = TRUE
       FOR UPDATE`,
      productIds,
    );
    if (products.length !== productIds.length) {
      throw new OrderError("One or more products are no longer available.", 409);
    }
    const byId = new Map(products.map((p) => [Number(p.id), p]));

    let subtotalCents = 0;
    for (const product of products) {
      const quantity = quantities.get(Number(product.id))!;
      if (Number(product.stock) < quantity) {
        throw new OrderError(`${product.name} does not have enough stock for this order.`, 409);
      }
    }
    for (const line of Array.from(lines.values())) {
      subtotalCents += Math.round(Number(byId.get(line.id)!.price) * 100) * line.quantity;
    }
    const subtotal = subtotalCents / 100;

    const [settingRows] = await connection.execute<RowDataPacket[]>(
      "SELECT setting_key, setting_value FROM settings WHERE setting_key IN ('delivery_charge','delivery_charge_outside')",
    );
    const setting = (key: string, fallback: number) => {
      const row = settingRows.find((r) => r.setting_key === key);
      return row ? Number(row.setting_value) : fallback;
    };
    const insideDhaka = /dhaka|ঢাকা/i.test(city);
    const deliveryChargeCents = Math.round(
      Math.max(0, insideDhaka ? setting("delivery_charge", 80) : setting("delivery_charge_outside", 130)) * 100,
    );
    const deliveryCharge = deliveryChargeCents / 100;
    const couponCode = String(body.couponCode ?? "").trim().toUpperCase();
    let discountAmount = 0;
    if (couponCode) {
      const [couponRows] = await connection.execute<RowDataPacket[]>(
        `SELECT discount FROM coupons
         WHERE code = ? AND status = 'Active' AND (expires_at IS NULL OR expires_at >= NOW()) LIMIT 1`,
        [couponCode],
      );
      if (!couponRows[0]) throw new OrderError("This coupon is invalid or has expired.", 400);
      discountAmount = Math.round((subtotalCents * Number(couponRows[0].discount)) / 100) / 100;
    }

    const totalCents = Math.max(0, subtotalCents - Math.round(discountAmount * 100)) + deliveryChargeCents;
    const total = totalCents / 100;
    // bKash/Nagad stay "pending" until an admin verifies the transaction ID.
    const paymentStatus = method === "sandbox" ? "paid" : "pending";
    const orderStatus = method === "sandbox" ? "processing" : "pending";
    const [orderResult] = await connection.execute(
      `INSERT INTO orders
       (customer_id, customer_name, email, phone, address, city, postcode, subtotal,
        delivery_charge, discount_amount, coupon_code, total, payment_method,
        payment_status, payment_ref, note, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        session?.id ?? null, name, email, phone, address, city, postcode, subtotal,
        deliveryCharge, discountAmount, couponCode || null, total, method,
        paymentStatus, paymentRef || null, note || null, orderStatus,
      ],
    );
    const orderId = Number((orderResult as { insertId: number }).insertId);

    for (const line of Array.from(lines.values())) {
      const product = byId.get(line.id)!;
      await connection.execute(
        `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, variant)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderId, product.id, product.name, line.quantity, product.price, line.variant || null],
      );
    }
    for (const [productId, quantity] of Array.from(quantities)) {
      await connection.execute("UPDATE products SET stock = stock - ? WHERE id = ?", [quantity, productId]);
    }
    await connection.execute(
      `INSERT INTO payments (order_id, method, amount, status, transaction_ref) VALUES (?, ?, ?, ?, ?)`,
      [orderId, method, total, paymentStatus, method === "sandbox" ? `SANDBOX-${orderId}` : paymentRef || null],
    );
    if (session && body.saveProfile) {
      await connection.execute(
        "UPDATE customers SET phone = ?, address = ?, city = ?, postcode = ? WHERE id = ?",
        [phone, address, city, postcode, session.id],
      );
    }
    await connection.commit();

    if (process.env.ADMIN_NOTIFY_EMAIL) {
      try {
        const [low] = await connection.query<RowDataPacket[]>("SELECT name, stock FROM products WHERE id IN (?) AND stock < 5", [Array.from(quantities.keys())]);
        if (low.length) {
          const list = low.map((p) => `<li>${esc(String(p.name))} — ${Number(p.stock) === 0 ? "<b>out of stock</b>" : `${Number(p.stock)} left`}</li>`).join("");
          void sendMail(process.env.ADMIN_NOTIFY_EMAIL, "Low stock alert", `<p>These products need restocking after order ${orderRef(orderId)}:</p><ul>${list}</ul>`);
        }
      } catch (error) {
        console.error("Low-stock check failed:", error);
      }
    }

    const ref = orderRef(orderId);
    const rows = Array.from(lines.values())
      .map((l) => `<li>${esc(byId.get(l.id)!.name)}${l.variant ? ` (${esc(l.variant)})` : ""} × ${l.quantity}</li>`)
      .join("");
    void sendMail(
      email,
      `Order ${ref} received`,
      `<p>Hi ${esc(name)}, thanks for your order!</p><ul>${rows}</ul><p>Total: <b>৳${total.toFixed(2)}</b> (${method.toUpperCase()}).</p><p>Track it anytime with your order reference <b>${ref}</b> and phone number.</p>`,
    );
    if (process.env.ADMIN_NOTIFY_EMAIL) {
      void sendMail(process.env.ADMIN_NOTIFY_EMAIL, `New order ${ref}`, `<p>${esc(name)} (${esc(phone)}) placed ${ref} — ৳${total.toFixed(2)} via ${method.toUpperCase()}.</p>`);
    }
    return NextResponse.json(
      { data: { id: ref, status: orderStatus, paymentStatus, paymentMethod: method, total } },
      { status: 201 },
    );
  } catch (error) {
    await rollback(connection);
    if (error instanceof OrderError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }
    throw error;
  } finally {
    connection.release();
  }
}
