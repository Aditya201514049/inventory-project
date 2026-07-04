import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, X } from 'lucide-react';
import { productApi } from '../../api/endpoints.js';
import { queryKeys } from '../../utils/queryKeys.js';
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js';

// Props: shopId, value (productId), onChange(product), excludeIds [], placeholder
export default function ProductSearchSelect({ shopId, value, onChange, excludeIds = [], placeholder = 'Search product' }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const debounced = useDebouncedValue(query, 300);
  const containerRef = useRef(null);

  const { data: products = [] } = useQuery({
    queryKey: queryKeys.products(shopId, { search: debounced, status: 'ACTIVE', limit: 20 }),
    queryFn: async () => {
      const r = await productApi.listByShop(shopId, { search: debounced || undefined, status: 'ACTIVE', limit: 20 });
      return r.data;
    },
    enabled: !!shopId && open,
    staleTime: 15 * 1000,
  });

  useEffect(() => {
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function select(p) {
    onChange(p);
    setQuery('');
    setOpen(false);
  }

  const selected = value;

  return (
    <div className="relative w-full" ref={containerRef}>
      {selected ? (
        <div className="flex items-center justify-between gap-2 input input-bordered input-sm h-9 min-h-0 py-1">
          <div className="min-w-0">
            <div className="truncate text-sm font-medium">{selected.name}</div>
            <div className="text-xs text-base-content/50 truncate">{selected.sku || 'no sku'} · stock {selected.stockQuantity}</div>
          </div>
          <button type="button" className="btn btn-ghost btn-xs btn-square" onClick={() => onChange(null)} aria-label="Clear">
            <X size={14} />
          </button>
        </div>
      ) : (
        <label className="input input-bordered input-sm flex items-center gap-2 w-full h-9 min-h-0">
          <Search size={14} className="opacity-60" />
          <input
            type="search"
            placeholder={placeholder}
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          />
        </label>
      )}
      {open && !selected && (
        <ul className="absolute z-40 mt-1 w-full menu bg-base-100 border border-base-300 rounded-box shadow max-h-64 overflow-y-auto p-1">
          {products.filter((p) => !excludeIds.includes(p._id)).length === 0 && (
            <li className="menu-title text-base-content/50 px-2">No products found</li>
          )}
          {products.filter((p) => !excludeIds.includes(p._id)).map((p) => (
            <li key={p._id}>
              <button type="button" className="flex items-center justify-between gap-2" onClick={() => select(p)}>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{p.name}</span>
                  <span className="block text-xs text-base-content/50 truncate">{p.sku || 'no sku'}</span>
                </span>
                <span className="badge badge-ghost badge-sm">stock {p.stockQuantity}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}