"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type ShopFiltersProps = {
  categories: string[];
  category?: string;
  query?: string;
  min?: string;
  max?: string;
  sort: string;
};

export default function ShopFilters({
  categories,
  category,
  query,
  min,
  max,
  sort,
}: ShopFiltersProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const hasFilters = Boolean(category || query || min || max || sort !== "featured");

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    values.forEach((value, key) => {
      const clean = String(value).trim();
      if (clean && !(key === "sort" && clean === "featured")) {
        params.set(key, clean);
      }
    });
    const nextUrl = params.toString() ? `/shop?${params.toString()}` : "/shop";
    router.replace(nextUrl, { scroll: false });
  }

  return (
    <form className={`shop-filter-panel ${open ? "is-open" : ""}`} onSubmit={apply}>
      <button
        className="filter-toggle"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="filter-title">
          <span className="filter-kicker">REFINE YOUR SEARCH</span>
          <strong>Filters</strong>
        </span>
        <span className="filter-toggle-icon" aria-hidden="true">
          {open ? "−" : "+"}
        </span>
      </button>
      <div className="filter-content" aria-hidden={!open}>
       <div className="filter-title filter-content-title">
        <span className="filter-kicker">REFINE YOUR SEARCH</span>
        <strong>Filter products</strong>
      </div>
      <label>
        Category
        <select name="category" defaultValue={category || ""}>
          <option value="">All categories</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div className="filter-price">
        <span>Price range</span>
        <div>
          <label>
            <span className="sr-only">Minimum price</span>
            <input name="min" type="number" min="0" placeholder="Min ৳" defaultValue={min || ""} />
          </label>
          <span>–</span>
          <label>
            <span className="sr-only">Maximum price</span>
            <input name="max" type="number" min="0" placeholder="Max ৳" defaultValue={max || ""} />
          </label>
        </div>
      </div>
      <label>
        Sort by
        <select name="sort" defaultValue={sort}>
          <option value="featured">Featured</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
          <option value="name">Name: A–Z</option>
        </select>
      </label>
      <input type="hidden" name="q" value={query || ""} />
      <div className="filter-actions">
        <button type="submit">Apply filters</button>
        {hasFilters && <Link href="/shop">Clear all</Link>}
      </div>
      </div>
    </form>
  );
}
