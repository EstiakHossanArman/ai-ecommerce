# NextMerce admin panel

Protected Next.js operations panel for products, inventory, categories,
orders/delivery, customers, coupons, payments, reports, and store settings.
All management APIs require an administrator session and a configured MySQL
database.

## Local setup

1. Copy `.env.example` to `.env.local`; use the same `DATABASE_URL` and
   `SESSION_SECRET` values as the storefront.
2. From `user-panel`, install dependencies and run `npm run db:migrate`.
3. From `admin-panel`, install dependencies and provision the first admin:

   ```powershell
   $env:ADMIN_EMAIL = "admin@example.com"
   $env:ADMIN_NAME = "Store Admin"
   $env:ADMIN_PASSWORD = "use-a-unique-password-of-at-least-12-characters"
   npm run admin:create
   ```

4. Start this panel with `npm run dev -- --port 3001`.

The storefront and admin panel must be served from the same site so their
HTTP-only session cookies work across the development ports. Use HTTPS in
production and keep environment files out of source control.

## Security and operations

- `SESSION_SECRET` must be a random value of at least 32 characters and must
  match in both applications.
- The admin creation script hashes passwords with scrypt; there is no public
  admin registration endpoint.
- Order cancellation restores reserved inventory; cancelled orders cannot be
  reopened through the admin API.
- Sandbox payments are simulated only and do not process real money.
- Configure a real payment provider, email service, backups, monitoring, and
  production deployment policies before taking live orders.
