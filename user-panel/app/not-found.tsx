import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-[min(520px,calc(100%-32px))] flex-col items-center justify-center gap-4 text-center">
      <p className="font-serif text-7xl text-[#c86542]">404</p>
      <h1 className="font-serif text-3xl">Page not found</h1>
      <p className="text-muted-foreground">The page you are looking for doesn&apos;t exist or has moved.</p>
      <Button asChild className="rounded-full"><Link href="/shop">Back to shop</Link></Button>
    </main>
  );
}
