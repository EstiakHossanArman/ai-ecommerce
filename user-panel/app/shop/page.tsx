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
    page?: string;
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

  const pageSize = 12;
  const pageCount = Math.max(1, Math.ceil(list.length / pageSize));
  const page = Math.min(pageCount, Math.max(1, Number(params.page) || 1));
  const visible = list.slice((page - 1) * pageSize, page * pageSize);
  const pageHref = (n: number) => {
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) if (value && key !== "page") next.set(key, value);
    if (n > 1) next.set("page", String(n));
    const qs = next.toString();
    return `/shop${qs ? `?${qs}` : ""}`;
  };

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
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      {!list.length && (
        <section className="empty-state">
          <h2>No products found.</h2>
          <p>Try a different search or clear the filters.</p>
          <Link className="button" href="/shop">Clear filters</Link>
        </section>
      )}
      {pageCount > 1 && (
        <nav className="pagination" aria-label="Pagination">
          {page > 1 && <Link href={pageHref(page - 1)}>← Prev</Link>}
          {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={pageHref(n)} className={n === page ? "active" : ""} aria-current={n === page ? "page" : undefined}>{n}</Link>
          ))}
          {page < pageCount && <Link href={pageHref(page + 1)}>Next →</Link>}
        </nav>
      )}
    </main>
  );
}
