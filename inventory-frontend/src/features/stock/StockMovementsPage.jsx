import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeftRight } from 'lucide-react';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { EmptyState, ErrorState } from '../../components/ui/States.jsx';
import { SkeletonRows } from '../../components/ui/Skeletons.jsx';
import Pager from '../../components/ui/Pager.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { useQuery } from '@tanstack/react-query';
import { stockMovementApi, productApi } from '../../api/endpoints.js';
import { useShopStore } from '../../stores/shopStore.js';
import {
  toStartOfDay, toEndOfDay, formatDateTime,
} from '../../utils/format.js';
import { STOCK_MOVEMENT_TYPE_OPTIONS } from '../../utils/constants.js';
import { queryKeys } from '../../utils/queryKeys.js';
import {
  REFERENCE_TYPE_OPTIONS,
} from './stockConstants.js';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';

const PAGE_SIZE = 15;

export default function StockMovementsPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const [searchParams, setSearchParams] = useSearchParams();
  const type = searchParams.get('type') || '';
  const product = searchParams.get('product') || '';
  const referenceType = searchParams.get('referenceType') || '';
  const startDate = searchParams.get('startDate') || '';
  const endDate = searchParams.get('endDate') || '';
  const page = Number(searchParams.get('page') || 1);

  const params = useMemo(() => ({
    type: type || undefined,
    product: product || undefined,
    referenceType: referenceType || undefined,
    startDate: startDate ? toStartOfDay(startDate) : undefined,
    endDate: endDate ? toEndOfDay(endDate) : undefined,
    page, limit: PAGE_SIZE,
  }), [type, product, referenceType, startDate, endDate, page]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.stockMovements(activeShopId, params),
    queryFn: async () => {
      const r = await stockMovementApi.listByShop(activeShopId, params);
      return { items: r.data, meta: r.meta };
    },
  });


  const { data: products = [] } = useQuery({
    queryKey: queryKeys.products(activeShopId, { status: 'ACTIVE', limit: 200 }),
    queryFn: async () => (await productApi.listByShop(activeShopId, { status: 'ACTIVE', limit: 200 })).data,
  });

  if (!activeShopId) return <EmptyShopState />;

  function updateParam(key, value, resetPage = true) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: true });
  }
  function setPage(p) { updateParam('page', p > 1 ? p : '', false); }

  const items = data?.items || [];
  const meta = data?.meta;

  return (
    <div>
      <PageHeader title="Stock movements" subtitle="Audit log of stock changes (read-only)" />

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 mb-4">
        <select className="select select-bordered select-sm w-full" value={type}
          onChange={(e) => updateParam('type', e.target.value)}>
          <option value="">All types</option>
          {STOCK_MOVEMENT_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select className="select select-bordered select-sm w-full" value={product}
          onChange={(e) => updateParam('product', e.target.value)}>
          <option value="">All products</option>
          {products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <select className="select select-bordered select-sm w-full" value={referenceType}
          onChange={(e) => updateParam('referenceType', e.target.value)}>
          <option value="">All sources</option>
          {REFERENCE_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <input type="date" className="input input-bordered input-sm w-full" value={startDate}
          onChange={(e) => updateParam('startDate', e.target.value)} aria-label="Start date" />
        <input type="date" className="input input-bordered input-sm w-full" value={endDate}
          onChange={(e) => updateParam('endDate', e.target.value)} aria-label="End date" />
      </div>

      <div className="card bg-base-100 border border-base-300">
        {isLoading && <SkeletonRows rows={10} cols={6} />}
        {isError && <ErrorState message="Failed to load stock movements" onRetry={refetch} />}
        {!isLoading && !items.length && !isError && (
          <EmptyState icon={ArrowLeftRight} title="No movements" description="Stock changes from purchases, sales, and adjustments will appear here." />
        )}
        {!isLoading && items.length > 0 && !isError && (
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr className="text-xs text-base-content/60">
                  <th>Date</th>
                  <th>Product</th>
                  <th>Type</th>
                  <th className="hidden sm:table-cell">Source</th>
                  <th className="text-right">Qty</th>
                  <th className="text-right">Prev</th>
                  <th className="text-right">Result</th>
                  <th className="hidden md:table-cell">Note</th>
                </tr>
              </thead>
              <tbody>
                {items.map((m) => (
                  <tr key={m._id} className="hover:bg-base-200/50">
                    <td className="whitespace-nowrap text-base-content/60">{formatDateTime(m.createdAt)}</td>
                    <td className="font-medium">{m.product?.name || '—'}</td>
                    <td><StatusBadge status={m.type} /></td>
                    <td className="hidden sm:table-cell">{m.referenceType}</td>
                    <td className="text-right font-medium">{m.quantity}</td>
                    <td className="text-right text-base-content/60">{m.previousStock}</td>
                    <td className="text-right font-semibold">{m.currentStock}</td>
                    <td className="hidden md:table-cell text-base-content/60 max-w-xs truncate">{m.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {meta && <div className="p-4 border-t border-base-200">
          <Pager page={meta.page} totalPages={meta.totalPages} total={meta.total} limit={meta.limit} onChange={setPage} />
        </div>}
      </div>
    </div>
  );
}