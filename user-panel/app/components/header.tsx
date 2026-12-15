"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Heart, Menu, PackageSearch, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import CartSheet from "./cart-sheet";
import { cn } from "@/lib/utils";

const categories = ["Tech", "Home", "Lifestyle"];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const activeCategory = useSearchParams().get("category");

  const links = [
    { name: "Shop", href: "/shop", active: pathname === "/shop" && !activeCategory },
    ...categories.map((c) => ({
      name: c,
      href: `/shop?category=${c}`,
      active: pathname === "/shop" && activeCategory === c,
    })),
  ];

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") || "").trim();
    router.replace(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-[min(1200px,calc(100%-32px))] items-center gap-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader>
              <SheetTitle className="text-xl font-bold tracking-tight">
                next<span className="text-[#c86542]">merce</span>
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4">
              {links.map((l) => (
                <SheetClose asChild key={l.name}>
                  <Link href={l.href} className={cn("rounded-md px-3 py-2 text-sm font-medium hover:bg-accent", l.active && "bg-accent")}>
                    {l.name}
                  </Link>
                </SheetClose>
              ))}
              <SheetClose asChild>
                <Link href="/track" className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent">Track order</Link>
              </SheetClose>
            </nav>
          </SheetContent>
        </Sheet>

        <Link href="/" className="text-2xl font-bold tracking-tight">
          next<span className="text-[#c86542]">merce</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Button key={l.name} asChild variant="ghost" size="sm" className={cn("text-muted-foreground", l.active && "bg-accent text-foreground")}>
              <Link href={l.href} aria-current={l.active ? "page" : undefined}>{l.name}</Link>
            </Button>
          ))}
        </nav>

        <form onSubmit={search} role="search" className="relative ml-auto hidden w-full max-w-xs lg:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" type="search" placeholder="Search products" aria-label="Search products" className="rounded-full bg-secondary pl-9 shadow-none" />
        </form>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <Button asChild variant="ghost" size="icon" className="lg:hidden" aria-label="Search">
            <Link href="/shop"><Search /></Link>
          </Button>
          <Button asChild variant="ghost" size="icon" aria-label="Wishlist"><Link href="/wishlist"><Heart /></Link></Button>
          <CartSheet />
          <Button asChild variant="ghost" size="icon" aria-label="Track order"><Link href="/track"><PackageSearch /></Link></Button>
          <Button asChild size="sm" className="rounded-full"><Link href="/account"><User /> Account</Link></Button>
        </div>
      </div>
    </header>
  );
}
