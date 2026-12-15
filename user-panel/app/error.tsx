"use client";
import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[60vh] w-[min(520px,calc(100%-32px))] flex-col items-center justify-center gap-4 text-center">
      <h1 className="font-serif text-3xl">Something went wrong</h1>
      <p className="text-muted-foreground">We hit an unexpected problem. Please try again.</p>
      <Button className="rounded-full" onClick={reset}>Try again</Button>
    </main>
  );
}
