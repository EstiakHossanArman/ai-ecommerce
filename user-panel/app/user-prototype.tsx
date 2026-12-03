"use client";

import { useMemo, useState } from "react";

type Product = {
  id: number;
  name: string;
  cat: string;
  price: number;
  stock: number;
  icon: string;
};
type Order = {
  id: string;
  customer: string;
  total: number;
  status: string;
  payment: string;
};
const products: Product[] = [
  {
    id: 1,
    name: "Wireless Headphones",
    cat: "Electronics",
    price: 2490,
    stock: 24,
    icon: "🎧",
  },
  {
    id: 2,
    name: "Classic Backpack",
    cat: "Fashion",
    price: 1290,
    stock: 18,
    icon: "🎒",
  },
  {
    id: 3,
    name: "Smart Watch",
    cat: "Electronics",
    price: 3490,
    stock: 8,
    icon: "⌚",
  },
  {
    id: 4,
    name: "Running Shoes",
    cat: "Fashion",
    price: 2190,
    stock: 15,
    icon: "👟",
  },
  {
    id: 5,
    name: "Desk Lamp",
    cat: "Home & Living",
    price: 990,
    stock: 4,
    icon: "💡",
  },
  {
    id: 6,
    name: "Coffee Mug",
    cat: "Home & Living",
    price: 450,
    stock: 32,
    icon: "☕",
  },
];
const screens = [
  "Home",
  "Shop",
  "Product Details",
  "Wishlist",
  "Cart",
  "Checkout",
  "Order Confirmation",
  "Order Tracking",
  "Login",
  "Registration",
  "My Account",
];
const money = (n: number) => `৳${n.toLocaleString("en-BD")}`;

export default function UserPrototype() {
  const [screen, setScreen] = useState("Home");
  const [selected, setSelected] = useState(products[0]);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [wish, setWish] = useState<number[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [orders, setOrders] = useState<Order[]>([]);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState("");
  const list = useMemo(
    () =>
      products.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) &&
          (category === "All" || p.cat === category),
      ),
    [query, category],
  );
  const cartItems = products.filter((p) => cart[p.id]);
  const subtotal = cartItems.reduce((sum, p) => sum + p.price * cart[p.id], 0);
  const notify = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(""), 2000);
  };
  const add = (id: number) => {
    const p = products.find((x) => x.id === id)!;
    if ((cart[id] || 0) >= p.stock) return notify("Stock limit reached");
    setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
    notify("Added to cart");
  };
  const openProduct = (p: Product) => {
    setSelected(p);
    setScreen("Product Details");
  };
  const cards = (items: Product[]) => (
    <div className="sm-cards">
      {items.length ? (
        items.map((p) => (
          <article className="sm-card" key={p.id}>
            <button className="sm-productpic" onClick={() => openProduct(p)}>
              {p.icon}
            </button>
            <div className="sm-cardbody">
              <small>{p.cat}</small>
              <b>{p.name}</b>
              <span className="sm-muted">{p.stock} in stock</span>
              <div className="sm-price">
                <b>{money(p.price)}</b>
                <button
                  className="sm-btn outline small"
                  onClick={() =>
                    setWish((w) =>
                      w.includes(p.id)
                        ? w.filter((x) => x !== p.id)
                        : [...w, p.id],
                    )
                  }
                >
                  {wish.includes(p.id) ? "♥" : "♡"}
                </button>
              </div>
              <button className="sm-btn outline" onClick={() => openProduct(p)}>
                View details
              </button>
              <button className="sm-btn orange" onClick={() => add(p.id)}>
                Add to cart
              </button>
            </div>
          </article>
        ))
      ) : (
        <div className="sm-panel">No products found.</div>
      )}
    </div>
  );
  const summary = (
    <aside className="sm-panel">
      <h3>Order summary</h3>
      <div className="sm-line">
        Subtotal <b>{money(subtotal)}</b>
      </div>
      <div className="sm-line">
        Delivery <b>{money(subtotal ? 80 : 0)}</b>
      </div>
      <div className="sm-total">
        Total <b>{money(subtotal + (subtotal ? 80 : 0))}</b>
      </div>
    </aside>
  );
  const place = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!cartItems.length) return notify("Cart is empty");
    const data = new FormData(e.currentTarget);
    const order = {
      id: `SM-${Date.now().toString().slice(-7)}`,
      customer: String(data.get("name")),
      total: subtotal + 80,
      status: "Pending",
      payment: String(data.get("payment")),
    };
    setOrders((o) => [order, ...o]);
    setLastOrder(order);
    setCart({});
    setScreen("Order Confirmation");
  };

  return (
    <div className="sm-root">
      <div className="sm-proto">
        <b>ShopMart • Interactive Prototype</b>
        <label>
          Screen{" "}
          <select value={screen} onChange={(e) => setScreen(e.target.value)}>
            {screens.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <button
          className="sm-btn outline small"
          onClick={() => setScreen("Shop")}
        >
          Toggle mobile preview
        </button>
        <span className="sm-muted">Live React implementation</span>
      </div>
      <div className="sm-device">
        <header className="sm-header">
          <button className="sm-logo" onClick={() => setScreen("Home")}>
            ▣ ShopMart <span>/ User Panel</span>
          </button>
          <nav>
            {["Home", "Shop", "Wishlist", "My Account"].map((s) => (
              <button
                key={s}
                className={screen === s ? "active" : ""}
                onClick={() => setScreen(s)}
              >
                {s}
              </button>
            ))}
          </nav>
          <button
            className="sm-btn outline small sm-cart"
            onClick={() => setScreen("Cart")}
          >
            Cart ({Object.values(cart).reduce((a, b) => a + b, 0)})
          </button>
        </header>
        <main>
          <div className="sm-pagehead">
            <div>
              <small>Home › {screen}</small>
              <h1>{screen}</h1>
            </div>
            <span>
              SCR-USR-{String(screens.indexOf(screen) + 1).padStart(2, "0")}
            </span>
          </div>
          {screen === "Home" && (
            <>
              <section className="sm-hero">
                <div>
                  <small>NEW SEASON • NEW FINDS</small>
                  <h2>Everything you love, in one place.</h2>
                  <p>
                    Discover everyday essentials at great prices. Delivered
                    across Bangladesh.
                  </p>
                  <button
                    className="sm-btn orange"
                    onClick={() => setScreen("Shop")}
                  >
                    Shop now
                  </button>
                </div>
                <i>🛍️</i>
              </section>
              <div className="sm-info">
                {["Fast delivery", "Cash on delivery", "Easy returns"].map(
                  (x) => (
                    <div key={x}>
                      ✓ <b>{x}</b>
                    </div>
                  ),
                )}
              </div>
              <h3>Featured products</h3>
              {cards(products)}
            </>
          )}
          {screen === "Shop" && (
            <>
              <div className="sm-toolbar">
                <input
                  placeholder="Search products"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option>All</option>
                  <option>Electronics</option>
                  <option>Fashion</option>
                  <option>Home & Living</option>
                </select>
              </div>
              {cards(list)}
            </>
          )}
          {screen === "Product Details" && (
            <div className="sm-grid2">
              <div className="sm-productpic detail">{selected.icon}</div>
              <div className="sm-panel">
                <span className="sm-chip">{selected.cat}</span>
                <h1>{selected.name}</h1>
                <div className="sm-amount">{money(selected.price)}</div>
                <p>Quality everyday product. Delivery available nationwide.</p>
                <p>{selected.stock} units available</p>
                <button
                  className="sm-btn orange"
                  onClick={() => add(selected.id)}
                >
                  Add to cart
                </button>
              </div>
            </div>
          )}
          {screen === "Wishlist" &&
            cards(products.filter((p) => wish.includes(p.id)))}
          {screen === "Cart" && (
            <div className="sm-gridwide">
              <div className="sm-table">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cartItems.map((p) => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{money(p.price)}</td>
                        <td>
                          <div className="sm-qty">
                            <button
                              onClick={() =>
                                setCart((c) => ({
                                  ...c,
                                  [p.id]: Math.max(0, c[p.id] - 1),
                                }))
                              }
                            >
                              −
                            </button>
                            <span>{cart[p.id]}</span>
                            <button onClick={() => add(p.id)}>+</button>
                          </div>
                        </td>
                        <td>{money(p.price * cart[p.id])}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div>
                {summary}
                <button
                  className="sm-btn orange full"
                  onClick={() => setScreen("Checkout")}
                >
                  Proceed to checkout
                </button>
              </div>
            </div>
          )}
          {screen === "Checkout" && (
            <>
              <div className="sm-steps">
                <span className="done">1 Cart</span>
                <span className="current">2 Delivery & payment</span>
                <span>3 Confirmation</span>
              </div>
              <div className="sm-gridwide">
                <form className="sm-panel" onSubmit={place}>
                  <h3>Delivery information</h3>
                  <Field label="Full name" name="name" />
                  <Field label="Phone" name="phone" />
                  <Field label="Delivery address" name="address" />
                  <label className="sm-field">
                    Payment method
                    <select name="payment">
                      <option>Cash on delivery</option>
                      <option>bKash</option>
                      <option>Card</option>
                    </select>
                  </label>
                  <button className="sm-btn orange">Place order</button>
                </form>
                {summary}
              </div>
            </>
          )}
          {screen === "Order Confirmation" && (
            <div className="sm-panel sm-center">
              <i className="sm-check">✓</i>
              <h2>
                {lastOrder ? "Order placed successfully" : "No new order yet"}
              </h2>
              <p>
                {lastOrder && `${lastOrder.id} • ${money(lastOrder.total)}`}
              </p>
              <button
                className="sm-btn"
                onClick={() => setScreen("Order Tracking")}
              >
                Track order
              </button>
            </div>
          )}
          {screen === "Order Tracking" && (
            <Tracking orders={orders} initial={lastOrder?.id || ""} />
          )}
          {(screen === "Login" || screen === "Registration") && (
            <form
              className="sm-auth"
              onSubmit={(e) => {
                e.preventDefault();
                setScreen("My Account");
              }}
            >
              <h2>{screen}</h2>
              {screen === "Registration" && (
                <Field label="Full name" name="name" />
              )}
              <Field label="Email" name="email" type="email" />
              <Field label="Password" name="password" type="password" />
              <button className="sm-btn full">Continue</button>
            </form>
          )}
          {screen === "My Account" && (
            <div className="sm-panel">
              <h3>Customer account • Order history</h3>
              <div className="sm-table">
                <table>
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td>{o.id}</td>
                        <td>{money(o.total)}</td>
                        <td>
                          <span className="sm-chip">{o.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
        <footer>ShopMart • User Panel • Interactive UI Prototype</footer>
      </div>
      <div className={`sm-toast ${toast ? "show" : ""}`}>{toast}</div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
}: {
  label: string;
  name: string;
  type?: string;
}) {
  return (
    <label className="sm-field">
      {label}
      <input name={name} type={type} required />
    </label>
  );
}
function Tracking({ orders, initial }: { orders: Order[]; initial: string }) {
  const [id, setId] = useState(initial);
  const found = orders.find((o) => o.id === id);
  return (
    <div className="sm-panel">
      <label className="sm-field">
        Order ID
        <input value={id} onChange={(e) => setId(e.target.value)} />
      </label>
      {found ? (
        <p>
          Order {found.id}: <span className="sm-chip">{found.status}</span>
        </p>
      ) : (
        <p className="sm-muted">Enter a valid order ID.</p>
      )}
    </div>
  );
}
