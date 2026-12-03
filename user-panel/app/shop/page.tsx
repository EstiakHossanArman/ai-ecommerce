import { getProducts } from "../services/product-service";
import ProductCard from "../components/product-card";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Shop({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const category = params.category;
  const products = await getProducts();
  const categories = Array.from(
    new Set(products.map((product) => product.category)),
  ).sort();
  const list = category
    ? products.filter((p) => p.category === category)
    : products;
  return (
    <main className="container shop-page">
      <div className="shop-heading">
        <div>
          <p className="eyebrow">THE COLLECTION</p>
          <h1>{category || "All products"}</h1>
          <p>{list.length} thoughtfully selected products</p>
        </div>
        <div className="filters">
          <Link className={!category ? "active" : ""} href="/shop">
            All
          </Link>
          {categories.map((name) => (
            <Link
              key={name}
              className={category === name ? "active" : ""}
              href={`/shop?category=${encodeURIComponent(name)}`}
            >
              {name}
            </Link>
          ))}
        </div>
      </div>
      <div className="product-grid">
        {list.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </main>
  );
}
