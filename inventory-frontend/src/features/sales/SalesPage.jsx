import { useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Plus, Receipt, Calendar } from 'lucide-react';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { EmptyState, ErrorState } from '../../components/ui/States.jsx';
import { SkeletonRows } from '../../components/ui/Skeletons.jsx';
import Pager from '../../components/ui/Pager.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { useSales } from './saleHooks.js';
import { useCustomers } from '../customers/customerHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import { useShops } from '../shops/shopHooks.js';
import { formatMoney, formatDate, toStartOfDay, toEndOfDay } from '../../utils/format.js';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';

const PAGE_SIZE = 10;

export default function SalesPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const [searchParams, setSearchParams] = useSearchParams();
  const customer = searchParams.get('customer') || '';
  const status = searchParams.get('status') || '';
  const startDate = searchParams.get('startDate') || '';
  const endDate = searchParams.get('endDate') || '';
  const page = Number(searchParams.get('page') || 1);
  const { data: shops = [] } = useShops();
  const currency = shops.find((s) => s._id === activeShopId)?.currency || 'USD';

  const queryParams = useMemo(() => ({
    customer: customer || undefined,
    startDate: startDate ? toStartOfDay(startDate) : undefined,
    endDate: endDate ? toEndOfDay(endDate) : undefined,
    page, limit: PAGE_SIZE,
  }), [customer, startDate, endDate, page]);

  const { data, isLoading, isError, refetch } = useSales(activeShopId, queryParams);
  const { data: customers = [] } = useCustomers(activeShopId, { status: 'ACTIVE' });

  if (!activeShopId) return <EmptyShopState />;

  function updateParam(key, value, resetPage = true) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: true });
  }
  function setPage(p) { updateParam('page', p > 1 ? p : '', false); }

  const items = (data?.items || []).filter((sale) => {
    if (!status) return true;
    return sale.paymentStatus === status;
  });
  const meta = data?.meta && status
    ? { ...data.meta, total: items.length }
    : data?.meta;

  return (
    <div>
      <PageHeader title="Sales" subtitle="Invoices and sales records"
        actions={<Link to="/app/sales/new" className="btn btn-primary btn-sm gap-2"><Plus size={16} /> New sale</Link>} />

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-4">
        <select className="select select-bordered select-sm w-full" value={customer}
          onChange={(e) => updateParam('customer', e.target.value)}>
          <option value="">All customers</option>
          {customers.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select className="select select-bordered select-sm w-full" value={status}
          onChange={(e) => updateParam('status', e.target.value)}>
          <option value="">All statuses</option>
          <option value="PAID">Paid</option>
          <option value="PARTIAL">Partial</option>
          <option value="DUE">Due</option>
        </select>
        <input type="date" className="input input-bordered input-sm w-full" value={startDate}
          onChange={(e) => updateParam('startDate', e.target.value)} aria-label="Start date" />
        <input type="date" className="input input-bordered input-sm w-full" value={endDate}
          onChange={(e) => updateParam('endDate', e.target.value)} aria-label="End date" />
      </div>

      <div className="card bg-base-100 border border-base-300">
        {isLoading && <SkeletonRows rows={8} cols={5} />}
        {isError && <ErrorState message="Failed to load sales" onRetry={refetch} />}
        {!isLoading && !items.length && !isError && (
          <EmptyState icon={Receipt} title="No sales" description="Create a sale to start invoicing."
            action={<Link to="/app/sales/new" className="btn btn-primary btn-sm gap-2"><Plus size={16} /> New sale</Link>} />
        )}
        {!isLoading && items.length > 0 && !isError && (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr className="text-xs text-base-content/60">
                  <th>Invoice no</th>
                  <th className="hidden sm:table-cell">Customer</th>
                  <th>Date</th>
                  <th className="text-right">Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((sale) => (
                  <tr key={sale._id} className="hover:bg-base-200/50">
                    <td><Link to={`/app/sales/${sale._id}`} className="font-medium hover:link">{sale.invoiceNo}</Link></td>
                    <td className="hidden sm:table-cell">{sale.customer ? sale.customer.name : (<span className="badge badge-soft">Walk-in</span>)}</td>
                    <td className="flex items-center gap-1 text-base-content/60"><Calendar size={12} /> {formatDate(sale.saleDate)}</td>
                    <td className="text-right font-medium">{formatMoney(sale.totalAmount, currency)}</td>
                    <td><StatusBadge status={sale.paymentStatus} /></td>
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