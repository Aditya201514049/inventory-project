import { useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Plus, ShoppingCart, Calendar } from 'lucide-react';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { EmptyState, ErrorState } from '../../components/ui/States.jsx';
import { SkeletonRows } from '../../components/ui/Skeletons.jsx';
import Pager from '../../components/ui/Pager.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { usePurchases } from './purchaseHooks.js';
import { useSuppliers } from '../suppliers/supplierHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import { useShops } from '../shops/shopHooks.js';
import { formatMoney, formatDate, toStartOfDay, toEndOfDay } from '../../utils/format.js';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';

const PAGE_SIZE = 10;

export default function PurchasesPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const [searchParams, setSearchParams] = useSearchParams();
  const supplier = searchParams.get('supplier') || '';
  const startDate = searchParams.get('startDate') || '';
  const endDate = searchParams.get('endDate') || '';
  const page = Number(searchParams.get('page') || 1);
  const { data: shops = [] } = useShops();
  const currency = shops.find((s) => s._id === activeShopId)?.currency || 'USD';

  const queryParams = useMemo(() => ({
    supplier: supplier || undefined,
    startDate: startDate ? toStartOfDay(startDate) : undefined,
    endDate: endDate ? toEndOfDay(endDate) : undefined,
    page, limit: PAGE_SIZE,
  }), [supplier, startDate, endDate, page]);

  const { data, isLoading, isError, refetch } = usePurchases(activeShopId, queryParams);
  const { data: suppliers = [] } = useSuppliers(activeShopId, { status: 'ACTIVE' });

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
      <PageHeader title="Purchases" subtitle="Goods received from suppliers"
        actions={<Link to="/app/purchases/new" className="btn btn-primary btn-sm gap-2"><Plus size={16} /> New purchase</Link>} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
        <label className="input input-bordered input-sm flex items-center gap-2 col-span-1">
          <select className="select select-ghost select-sm p-0 border-0 bg-transparent" value={supplier}
            onChange={(e) => updateParam('supplier', e.target.value)}>
            <option value="">All suppliers</option>
            {suppliers.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </label>
        <input type="date" className="input input-bordered input-sm w-full" value={startDate}
          onChange={(e) => updateParam('startDate', e.target.value)} aria-label="Start date" />
        <input type="date" className="input input-bordered input-sm w-full" value={endDate}
          onChange={(e) => updateParam('endDate', e.target.value)} aria-label="End date" />
      </div>

      <div className="card bg-base-100 border border-base-300">
        {isLoading && <SkeletonRows rows={8} cols={5} />}
        {isError && <ErrorState message="Failed to load purchases" onRetry={refetch} />}
        {!isLoading && !items.length && !isError && (
          <EmptyState icon={ShoppingCart} title="No purchases" description="Record a purchase to add stock and track supplier dues."
            action={<Link to="/app/purchases/new" className="btn btn-primary btn-sm gap-2"><Plus size={16} /> New purchase</Link>} />
        )}
        {!isLoading && items.length > 0 && !isError && (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr className="text-xs text-base-content/60">
                  <th>Purchase no</th>
                  <th className="hidden sm:table-cell">Supplier</th>
                  <th>Date</th>
                  <th className="text-right">Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p._id} className="hover:bg-base-200/50">
                    <td><Link to={`/app/purchases/${p._id}`} className="font-medium hover:link">{p.purchaseNo}</Link></td>
                    <td className="hidden sm:table-cell">{p.supplier?.name || '—'}</td>
                    <td className="flex items-center gap-1 text-base-content/60"><Calendar size={12} /> {formatDate(p.purchaseDate)}</td>
                    <td className="text-right font-medium">{formatMoney(p.totalAmount, currency)}</td>
                    <td><StatusBadge status={p.paymentStatus} /></td>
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