import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="brand">
            next<span>merce</span>
          </div>
          <p>A considered collection for modern everyday life.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link href="/shop">All products</Link>
          <Link href="/shop?category=Tech">Tech</Link>
          <Link href="/shop?category=Home">Home</Link>
        </div>
        <div>
          <h4>Help</h4>
          <Link href="/checkout">Checkout</Link>
          <Link href="/shop">Browse collection</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        © 2026 NextMerce. Built for better everyday shopping.
      </div>
    </footer>
  );
}
