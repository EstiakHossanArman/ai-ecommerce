"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

type Props = { categories: string[]; category?: string; query?: string; min?: string; max?: string; sort: string };

const selectCls = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

export default function ShopFilters({ categories, category, query, min, max, sort }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const hasFilters = Boolean(category || query || min || max || sort !== "featured");

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    new FormData(event.currentTarget).forEach((value, key) => {
      const clean = String(value).trim();
      if (clean && !(key === "sort" && clean === "featured")) params.set(key, clean);
    });
    router.replace(params.toString() ? `/shop?${params}` : "/shop", { scroll: false });
  }

  return (
    <Card className="mb-8 p-4">
      <form onSubmit={apply}>
        <Button type="button" variant="ghost" className="w-full justify-between md:hidden" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span className="flex items-center gap-2"><SlidersHorizontal /> Filters</span>
          <span>{open ? "−" : "+"}</span>
        </Button>
        <div className={`${open ? "mt-4 grid" : "hidden"} gap-4 md:mt-0 md:grid md:grid-cols-[1fr_1.4fr_1fr_auto] md:items-end`}>
          <div className="space-y-2">
            <Label htmlFor="f-category">Category</Label>
            <select id="f-category" name="category" defaultValue={category || ""} className={selectCls}>
              <option value="">All categories</option>
              {categories.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <Label>Price range</Label>
            <div className="flex items-center gap-2">
              <Input name="min" type="number" min="0" placeholder="Min ৳" defaultValue={min || ""} aria-label="Minimum price" />
              <span className="text-muted-foreground">–</span>
              <Input name="max" type="number" min="0" placeholder="Max ৳" defaultValue={max || ""} aria-label="Maximum price" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="f-sort">Sort by</Label>
            <select id="f-sort" name="sort" defaultValue={sort} className={selectCls}>
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="name">Name: A–Z</option>
            </select>
          </div>
          <input type="hidden" name="q" value={query || ""} />
          <div className="flex items-center gap-2">
            <Button type="submit">Apply</Button>
            {hasFilters && <Button asChild variant="ghost"><Link href="/shop">Clear</Link></Button>}
          </div>
        </div>
      </form>
    </Card>
  );
}
