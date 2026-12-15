import { getProducts } from "../services/product-service";
import ProductCard from "../components/product-card";
import ShopFilters from "../components/shop-filters";
import Link from "next/link";
import { Button } from "@/components/ui/button";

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
    <main className="mx-auto w-[min(1200px,calc(100%-32px))] py-10">
      <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#c86542]">THE COLLECTION</p>
          <h1 className="mt-1 font-serif text-4xl">{category || (query ? `Results for "${params.q}"` : "All products")}</h1>
          <p className="mt-1 text-muted-foreground">{list.length} thoughtfully selected products</p>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Quick category filters">
          {[null, ...categories].map((name) => {
            const active = (name ?? undefined) === category;
            return (
              <Button key={name ?? "all"} asChild size="sm" variant={active ? "default" : "outline"} className="rounded-full">
                <Link href={name ? `/shop?category=${encodeURIComponent(name)}` : "/shop"} aria-current={active ? "page" : undefined}>{name ?? "All"}</Link>
              </Button>
            );
          })}
        </div>
      </div>
      <ShopFilters categories={categories} category={category} query={params.q} min={params.min} max={params.max} sort={sort} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
        {visible.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
      {!list.length && (
        <section className="rounded-xl border border-dashed py-20 text-center">
          <h2 className="font-serif text-2xl">No products found.</h2>
          <p className="mt-2 text-muted-foreground">Try a different search or clear the filters.</p>
          <Button asChild className="mt-6"><Link href="/shop">Clear filters</Link></Button>
        </section>
      )}
      {pageCount > 1 && (
        <nav className="mt-12 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
          {page > 1 && <Button asChild variant="outline" size="sm"><Link href={pageHref(page - 1)}>← Prev</Link></Button>}
          {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
            <Button key={n} asChild size="sm" variant={n === page ? "default" : "outline"}>
              <Link href={pageHref(n)} aria-current={n === page ? "page" : undefined}>{n}</Link>
            </Button>
          ))}
          {page < pageCount && <Button asChild variant="outline" size="sm"><Link href={pageHref(page + 1)}>Next →</Link></Button>}
        </nav>
      )}
    </main>
  );
}
