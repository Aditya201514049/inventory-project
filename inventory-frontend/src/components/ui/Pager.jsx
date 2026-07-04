import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pager({ page, totalPages, total, limit, onChange }) {
  if (!total || total === 0) return null;
  const pages = Math.max(1, totalPages || 1);
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
      <div className="text-xs text-base-content/60">
        Showing <span className="font-medium">{from}</span>–
        <span className="font-medium">{to}</span> of{' '}
        <span className="font-medium">{total}</span>
      </div>
      <div className="join">
        <button
          type="button"
          className="join-item btn btn-sm"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={14} />
        </button>
        <button type="button" className="join-item btn btn-sm" disabled>
          {page} / {pages}
        </button>
        <button
          type="button"
          className="join-item btn btn-sm"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}