import Link from "next/link";
import { Separator } from "@/components/ui/separator";

const cols = [
  { title: "Shop", links: [["All products", "/shop"], ["Tech", "/shop?category=Tech"], ["Home", "/shop?category=Home"], ["Lifestyle", "/shop?category=Lifestyle"]] },
  { title: "Help", links: [["Track my order", "/track"], ["My account", "/account"], ["Reset password", "/forgot-password"]] },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t bg-secondary/50">
      <div className="mx-auto grid w-[min(1200px,calc(100%-32px))] gap-10 py-12 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <div className="text-2xl font-bold tracking-tight">next<span className="text-[#c86542]">merce</span></div>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">A considered collection for modern everyday life.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="mb-3 text-sm font-semibold">{c.title}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {c.links.map(([n, h]) => (
                <li key={n}><Link href={h} className="transition-colors hover:text-foreground">{n}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Separator />
      <div className="mx-auto w-[min(1200px,calc(100%-32px))] py-6 text-sm text-muted-foreground">
        © 2026 NextMerce. Built for better everyday shopping.
      </div>
    </footer>
  );
}
