"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pageCount, onChange, total }) {
  if (pageCount <= 1) return null;
  return (
    <div className="adm-pagination" aria-label="Pagination">
      <span className="adm-pagination-meta">
        Showing page {page} of {pageCount} · {total} records
      </span>
      <div className="adm-pagination-actions">
        <button className="adm-icon-btn" type="button" onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page">
          <ChevronLeft size={16} />
        </button>
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
          <button className={`adm-page-btn ${number === page ? "active" : ""}`} type="button" key={number} onClick={() => onChange(number)} aria-current={number === page ? "page" : undefined}>
            {number}
          </button>
        ))}
        <button className="adm-icon-btn" type="button" onClick={() => onChange(page + 1)} disabled={page === pageCount} aria-label="Next page">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
