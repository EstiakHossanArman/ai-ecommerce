import Link from "next/link";
import Newsletter from "./components/newsletter";
import ProductCard from "./components/product-card";
import { getProducts } from "./services/product-service";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await getProducts();
  return (
    <>
      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <p className="eyebrow">CURATED FOR EVERYDAY LIVING</p>
              <h1>
                Good things, <em>well chosen.</em>
              </h1>
              <p className="hero-text">
                Discover useful, beautiful products for your home, work and
                everyday adventures. Delivered across Bangladesh.
              </p>
              <Link href="/shop" className="button">
                Explore the collection <span>↗</span>
              </Link>
            </div>
            {products[0] && (
              <div className="hero-art">
                <div className="hero-shape" />
                <img src={products[0].image} alt={products[0].name} />
              </div>
            )}
          </div>
        </section>
        <section className="section container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE EDIT</p>
              <h2>Featured finds</h2>
            </div>
            <Link href="/shop" className="text-link">
              View all products ↗
            </Link>
          </div>
          <div className="product-grid">
            {products
              .filter((p) => p.featured)
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </div>
        </section>
        <section className="feature-strip">
          <div className="container feature-grid">
            <div>
              <span>01</span>
              <h3>Thoughtfully selected</h3>
              <p>
                Every product earns its place through quality, usefulness and
                lasting design.
              </p>
            </div>
            <div>
              <span>02</span>
              <h3>Delivery made simple</h3>
              <p>
                Reliable delivery and cash on delivery available across
                Bangladesh.
              </p>
            </div>
            <div>
              <span>03</span>
              <h3>Easy, secure checkout</h3>
              <p>
                Your order is handled with clear pricing and a smooth checkout
                flow.
              </p>
            </div>
          </div>
        </section>
        <section className="newsletter">
          <div className="container">
            <p className="eyebrow">STAY IN THE LOOP</p>
            <h2>More good things, occasionally.</h2>
            <p>New arrivals, useful ideas and small moments of inspiration.</p>
            <Newsletter />
          </div>
        </section>
      </main>
    </>
  );
}
