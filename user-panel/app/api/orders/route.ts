import { NextResponse } from "next/server";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { getDb } from "../../lib/db";
import { readSession } from "../../lib/session";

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
            payment_method, payment_status, tracking_code, status, created_at
     FROM orders WHERE customer_id = ? ORDER BY created_at DESC LIMIT 100`,
    [session.id],
  );
  const ids = orders.map((order) => Number(order.id));
  const itemsByOrder = new Map<number, RowDataPacket[]>();
  if (ids.length) {
    const [items] = await db.execute<RowDataPacket[]>(
      `SELECT order_id, product_name, quantity, unit_price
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

export async function POST(request: Request) {
  const body = await request.json();
  const customer = body.customer ?? {};
  const name = String(customer.name ?? "").trim();
  const email = String(customer.email ?? "")
    .trim()
    .toLowerCase();
  const address = String(customer.address ?? "").trim();
  const city = String(customer.city ?? "").trim();
  const postcode = String(customer.postcode ?? "").trim();
  const method = String(body.paymentMethod ?? "cod").toLowerCase();
  const rawItems = body.items;

  if (
    !name ||
    name.length > 160 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !address ||
    address.length > 255 ||
    !city ||
    city.length > 100 ||
    !postcode ||
    postcode.length > 30
  ) {
    return NextResponse.json(
      { message: "Enter complete and valid delivery information." },
      { status: 400 },
    );
  }
  if (
    !Array.isArray(rawItems) ||
    rawItems.length < 1 ||
    rawItems.length > 50 ||
    rawItems.some(
      (item: { id?: unknown; quantity?: unknown } | null) =>
        !item ||
        !Number.isInteger(Number(item.id)) ||
        Number(item.id) < 1 ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1 ||
        Number(item.quantity) > 99,
    )
  ) {
    return NextResponse.json(
      { message: "Your bag contains invalid items or quantities." },
      { status: 400 },
    );
  }
  if (!["cod", "sandbox"].includes(method)) {
    return NextResponse.json(
      { message: "Choose cash on delivery or the sandbox payment option." },
      { status: 400 },
    );
  }
  if (
    method === "sandbox" &&
    process.env.NODE_ENV === "production" &&
    process.env.PAYMENT_MODE !== "sandbox"
  ) {
    return NextResponse.json(
      { message: "Sandbox payments are not enabled for this deployment." },
      { status: 400 },
    );
  }

  const quantities = new Map<number, number>();
  for (const item of rawItems as Array<{ id: number; quantity: number }>) {
    const id = Number(item.id);
    quantities.set(id, (quantities.get(id) ?? 0) + Number(item.quantity));
  }
  if (Array.from(quantities.values()).some((quantity) => quantity > 99)) {
    return NextResponse.json(
      { message: "Maximum quantity per product is 99." },
      { status: 400 },
    );
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json(
      { message: "Checkout is unavailable until the database is configured." },
      { status: 503 },
    );
  }

  const session = readSession(request, "customer");
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    if (session) {
      const [customers] = await connection.execute<RowDataPacket[]>(
        "SELECT id FROM customers WHERE id = ? AND status = 'Active' LIMIT 1",
        [session.id],
      );
      if (!customers.length) {
        throw new OrderError("This customer account is inactive.", 401);
      }
    }
    const productIds = Array.from(quantities.keys());
    const [products] = await connection.execute<ProductRow[]>(
      `SELECT id, name, price, stock FROM products
       WHERE id IN (${productIds.map(() => "?").join(",")}) AND is_active = TRUE
       FOR UPDATE`,
      productIds,
    );
    if (products.length !== productIds.length) {
      throw new OrderError(
        "One or more products are no longer available.",
        409,
      );
    }

    let subtotalCents = 0;
    for (const product of products) {
      const quantity = quantities.get(Number(product.id))!;
      if (Number(product.stock) < quantity) {
        throw new OrderError(
          `${product.name} does not have enough stock for this order.`,
          409,
        );
      }
      subtotalCents += Math.round(Number(product.price) * 100) * quantity;
    }
    const subtotal = subtotalCents / 100;

    const [settingRows] = await connection.execute<RowDataPacket[]>(
      "SELECT setting_value FROM settings WHERE setting_key = 'delivery_charge' LIMIT 1",
    );
    const deliveryChargeCents = Math.round(
      Math.max(0, Number(settingRows[0]?.setting_value ?? 80)) * 100,
    );
    const deliveryCharge = deliveryChargeCents / 100;
    const couponCode = String(body.couponCode ?? "")
      .trim()
      .toUpperCase();
    let discountAmount = 0;
    if (couponCode) {
      const [couponRows] = await connection.execute<RowDataPacket[]>(
        `SELECT discount FROM coupons
         WHERE code = ? AND status = 'Active'
           AND (expires_at IS NULL OR expires_at >= NOW())
         LIMIT 1`,
        [couponCode],
      );
      if (!couponRows[0]) {
        throw new OrderError("This coupon is invalid or has expired.", 400);
      }
      discountAmount =
        Math.round((subtotalCents * Number(couponRows[0].discount)) / 100) /
        100;
    }

    const totalCents =
      Math.max(0, subtotalCents - Math.round(discountAmount * 100)) +
      deliveryChargeCents;
    const total = totalCents / 100;
    const paymentStatus = method === "sandbox" ? "paid" : "pending";
    const orderStatus = method === "sandbox" ? "processing" : "pending";
    const [orderResult] = await connection.execute(
      `INSERT INTO orders
       (customer_id, customer_name, email, address, city, postcode, subtotal,
        delivery_charge, discount_amount, coupon_code, total, payment_method,
        payment_status, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        session?.id ?? null,
        name,
        email,
        address,
        city,
        postcode,
        subtotal,
        deliveryCharge,
        discountAmount,
        couponCode || null,
        total,
        method,
        paymentStatus,
        orderStatus,
      ],
    );
    const orderId = Number((orderResult as { insertId: number }).insertId);

    for (const product of products) {
      const quantity = quantities.get(Number(product.id))!;
      await connection.execute(
        `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price)
         VALUES (?, ?, ?, ?, ?)`,
        [orderId, product.id, product.name, quantity, product.price],
      );
      await connection.execute(
        "UPDATE products SET stock = stock - ? WHERE id = ?",
        [quantity, product.id],
      );
    }
    await connection.execute(
      `INSERT INTO payments (order_id, method, amount, status, transaction_ref)
       VALUES (?, ?, ?, ?, ?)`,
      [
        orderId,
        method,
        total,
        paymentStatus,
        method === "sandbox" ? `SANDBOX-${orderId}` : null,
      ],
    );
    await connection.commit();
    return NextResponse.json(
      {
        data: {
          id: `#NM-${String(orderId).padStart(4, "0")}`,
          status: orderStatus,
          paymentStatus,
          paymentMethod: method,
          total,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    await rollback(connection);
    if (error instanceof OrderError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.status },
      );
    }
    throw error;
  } finally {
    connection.release();
  }
}
