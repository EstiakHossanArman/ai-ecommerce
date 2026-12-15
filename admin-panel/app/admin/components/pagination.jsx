"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Pagination({ page, pageCount, onChange, total }) {
  if (pageCount <= 1) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3" aria-label="Pagination">
      <span className="text-sm text-muted-foreground">Page {page} of {pageCount} · {total} records</span>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page"><ChevronLeft /></Button>
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
          <Button key={n} size="icon" variant={n === page ? "default" : "outline"} onClick={() => onChange(n)} aria-current={n === page ? "page" : undefined}>{n}</Button>
        ))}
        <Button variant="outline" size="icon" onClick={() => onChange(page + 1)} disabled={page === pageCount} aria-label="Next page"><ChevronRight /></Button>
      </div>
    </div>
  );
}
