import Link from "next/link";
import { ArrowUpRight, Truck, ShieldCheck, Sparkles } from "lucide-react";
import Newsletter from "./components/newsletter";
import ProductCard from "./components/product-card";
import { getProducts } from "./services/product-service";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const features = [
  { icon: Sparkles, title: "Thoughtfully selected", text: "Every product earns its place through quality, usefulness and lasting design." },
  { icon: Truck, title: "Delivery made simple", text: "Reliable delivery and cash on delivery available across Bangladesh." },
  { icon: ShieldCheck, title: "Easy, secure checkout", text: "Your order is handled with clear pricing and a smooth checkout flow." },
];

export default async function Home() {
  const products = await getProducts();
  const featured = products.filter((p) => p.featured);
  return (
    <main>
      <section className="bg-gradient-to-br from-[#f6f4ef] via-background to-[#f6e7df]">
        <div className="mx-auto grid w-[min(1200px,calc(100%-32px))] items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#c86542]">CURATED FOR EVERYDAY LIVING</p>
            <h1 className="mt-4 font-serif text-5xl leading-[1.05] md:text-6xl">
              Good things, <em className="text-[#c86542]">well chosen.</em>
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              Discover useful, beautiful products for your home, work and everyday adventures. Delivered across Bangladesh.
            </p>
            <Button asChild size="lg" className="mt-8 rounded-full">
              <Link href="/shop">Explore the collection <ArrowUpRight /></Link>
            </Button>
          </div>
          {products[0] && (
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-4 rotate-3 rounded-[2rem] bg-[#c86542]/15" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={products[0].image} alt={products[0].name} className="relative aspect-square w-full rounded-[2rem] object-cover shadow-2xl" />
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto w-[min(1200px,calc(100%-32px))] py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#c86542]">THE EDIT</p>
            <h2 className="mt-1 font-serif text-3xl md:text-4xl">Featured finds</h2>
          </div>
          <Button asChild variant="link"><Link href="/shop">View all products <ArrowUpRight /></Link></Button>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="bg-secondary/60 py-14">
        <div className="mx-auto grid w-[min(1200px,calc(100%-32px))] gap-6 md:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="shadow-none">
              <CardContent className="space-y-3">
                <div className="flex size-11 items-center justify-center rounded-full bg-[#c86542]/10 text-[#c86542]"><Icon className="size-5" /></div>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="py-20 text-center">
        <div className="mx-auto w-[min(560px,calc(100%-32px))]">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#c86542]">STAY IN THE LOOP</p>
          <h2 className="mt-2 font-serif text-3xl md:text-4xl">More good things, occasionally.</h2>
          <p className="mt-3 text-muted-foreground">New arrivals, useful ideas and small moments of inspiration.</p>
          <Newsletter />
        </div>
      </section>
    </main>
  );
}
