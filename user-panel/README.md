# NextMerce storefront

Next.js storefront with MySQL-backed products, customer accounts, guest checkout,
order history, inventory-aware ordering, coupon validation, and payment records.

## Local setup

1. Use Node.js 20+ and MySQL 8+.
2. Copy `.env.example` to `.env.local`, configure `DATABASE_URL`, and set a
   random `SESSION_SECRET` with at least 32 characters. Use the same session
   secret in `admin-panel/.env.local`.
3. Install dependencies with `npm install`.
4. Run `npm run db:migrate` to create/upgrade the store tables and seed the
   default categories and settings.
5. Start with `npm run dev`.

The migration preserves existing products and orders. Back up the database
before applying it to an existing store.

## Customer and order flow

- Customers can register/sign in; guest checkout remains available.
- Checkout re-reads current prices and stock in a database transaction, reserves
  stock, validates active coupons, and records the order/payment atomically.
- Customer sessions use signed, HTTP-only cookies. Passwords are stored as
  scrypt hashes.
- `cod` records a pending cash-on-delivery payment. `sandbox` is a clearly
  marked test-only simulated payment; it does not charge a real payment
  provider. Production deployments must explicitly set `PAYMENT_MODE=sandbox`
  to allow it. No live gateway is configured.

## API routes

- `GET /api/products`, `GET /api/products/[slug]`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`,
  `GET /api/auth/me`
- `POST /api/orders` (guest or signed-in checkout), `GET /api/orders`
  (signed-in customer's history)
- `POST /api/coupons/validate`, `GET /api/store-settings`
- `POST /api/newsletter`

Configure email delivery and a real payment provider separately before
production launch.
