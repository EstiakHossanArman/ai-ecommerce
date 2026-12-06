import { getProducts } from "../services/product-service";
import ProductCard from "../components/product-card";
import ShopFilters from "../components/shop-filters";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Shop({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    q?: string;
    sort?: string;
    min?: string;
    max?: string;
  }>;
}) {
  const params = await searchParams;
  const category = params.category;
  const query = (params.q || "").trim().toLowerCase();
  const sort = params.sort || "featured";
  const min = Number(params.min);
  const max = Number(params.max);
  const products = await getProducts();
  const categories = Array.from(
    new Set(products.map((product) => product.category)),
  ).sort();

  let list = category
    ? products.filter((product) => product.category === category)
    : products;
  if (query) {
    list = list.filter((product) =>
      [product.name, product.category, product.description].some((value) =>
        value.toLowerCase().includes(query),
      ),
    );
  }
  if (Number.isFinite(min) && min >= 0) {
    list = list.filter((product) => product.price >= min);
  }
  if (Number.isFinite(max) && max >= 0) {
    list = list.filter((product) => product.price <= max);
  }
  list = [...list].sort((a, b) => {
    if (sort === "price-low") return a.price - b.price;
    if (sort === "price-high") return b.price - a.price;
    if (sort === "name") return a.name.localeCompare(b.name);
    return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
  });

  return (
    <main className="container shop-page">
      <div className="shop-heading">
        <div>
          <p className="eyebrow">THE COLLECTION</p>
          <h1>
            {category || (query ? `Results for "${params.q}"` : "All products")}
          </h1>
          <p>{list.length} thoughtfully selected products</p>
        </div>
        <div className="filters" aria-label="Quick category filters">
          <Link
            className={!category ? "active" : ""}
            aria-current={!category ? "page" : undefined}
            href="/shop"
          >
            All
          </Link>
          {categories.map((name) => (
            <Link
              key={name}
              className={category === name ? "active" : ""}
              aria-current={category === name ? "page" : undefined}
              href={`/shop?category=${encodeURIComponent(name)}`}
            >
              {name}
            </Link>
          ))}
        </div>
      </div>
      <ShopFilters
        categories={categories}
        category={category}
        query={params.q}
        min={params.min}
        max={params.max}
        sort={sort}
      />
      <div className="product-grid">
        {list.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </main>
  );
}
