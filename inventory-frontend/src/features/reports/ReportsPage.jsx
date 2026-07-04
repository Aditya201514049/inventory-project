import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import { BarChart3, Banknote, ShoppingCart, Wallet, Boxes, AlertTriangle } from 'lucide-react';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { SkeletonStatCards, SkeletonRows } from '../../components/ui/Skeletons.jsx';
import { ErrorState, EmptyState } from '../../components/ui/States.jsx';
import { reportApi, shopApi } from '../../api/endpoints.js';
import { queryKeys } from '../../utils/queryKeys.js';
import { useShopStore } from '../../stores/shopStore.js';
import { formatMoney, toStartOfDay, toEndOfDay } from '../../utils/format.js';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';

export default function ReportsPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const [searchParams, setSearchParams] = useSearchParams();
  const startDate = searchParams.get('startDate') || '';
  const endDate = searchParams.get('endDate') || '';

  const params = useMemo(() => ({
    startDate: startDate ? toStartOfDay(startDate) : undefined,
    endDate: endDate ? toEndOfDay(endDate) : undefined,
  }), [startDate, endDate]);

  const summary = useQuery({
    queryKey: queryKeys.reportSummary(activeShopId, params),
    queryFn: async () => (await reportApi.summary(activeShopId, params)).data,
  });
  const daily = useQuery({
    queryKey: queryKeys.reportDailySales(activeShopId, params),
    queryFn: async () => (await reportApi.dailySales(activeShopId, params)).data,
  });
  const monthly = useQuery({
    queryKey: queryKeys.reportMonthlySales(activeShopId, params),
    queryFn: async () => (await reportApi.monthlySales(activeShopId, params)).data,
  });
  const top = useQuery({
    queryKey: queryKeys.reportTopProducts(activeShopId, { ...params, limit: 10 }),
    queryFn: async () => (await reportApi.topProducts(activeShopId, { ...params, limit: 10 })).data,
  });
  const lowStock = useQuery({
    queryKey: queryKeys.reportLowStock(activeShopId),
    queryFn: async () => (await reportApi.lowStock(activeShopId)).data,
  });
  const currentStock = useQuery({
    queryKey: queryKeys.reportStock(activeShopId),
    queryFn: async () => (await reportApi.stock(activeShopId)).data,
  });
  const { data: shops = [] } = useShopCurrency(activeShopId);
  const currency = shops.find((s) => s._id === activeShopId)?.currency || 'USD';

  if (!activeShopId) return <EmptyShopState />;

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    setSearchParams(next, { replace: true });
  }

  if (summary.isLoading) {
    return (
      <div>
        <PageHeader title="Reports" subtitle="Performance overview" />
        <SkeletonStatCards count={4} />
        <div className="mt-6"><SkeletonRows rows={5} cols={4} /></div>
      </div>
    );
  }
  if (summary.isError) {
    return (
      <div>
        <PageHeader title="Reports" subtitle="Performance overview" />
        <ErrorState message="Failed to load reports" onRetry={summary.refetch} />
      </div>
    );
  }

  const s = summary.data || {};
  const dailyData = (daily.data || []).map((d) => ({ date: d._id, total: d.totalSales, count: d.count }));
  const monthlyData = (monthly.data || []).map((d) => ({ month: d._id, total: d.totalSales, count: d.count }));
  const topData = top.data || [];
  const lowItems = lowStock.data || [];

  return (
    <div>
      <PageHeader title="Reports" subtitle="Performance overview"
        actions={
          <div className="flex gap-2">
            <input type="date" className="input input-bordered input-sm w-full sm:w-auto" value={startDate}
              onChange={(e) => updateParam('startDate', e.target.value)} aria-label="Start date" />
            <input type="date" className="input input-bordered input-sm w-full sm:w-auto" value={endDate}
              onChange={(e) => updateParam('endDate', e.target.value)} aria-label="End date" />
          </div>
        } />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Total sales" value={formatMoney(s.totalSales, currency)} sub={`${s.salesCount || 0} sales`} icon={Banknote} tone="text-success" />
        <Stat label="Total purchases" value={formatMoney(s.totalPurchases, currency)} sub={`${s.purchasesCount || 0} purchases`} icon={ShoppingCart} tone="text-info" />
        <Stat label="Total expenses" value={formatMoney(s.totalExpenses, currency)} sub={`${s.expensesCount || 0} expenses`} icon={Wallet} tone="text-error" />
        <Stat label="Estimated profit" value={formatMoney(s.estimatedProfit, currency)} sub="sales − purchases − expenses" icon={BarChart3} tone={s.estimatedProfit >= 0 ? 'text-primary' : 'text-error'} />
      </div>
      <p className="text-xs text-base-content/50 mt-2">
        Estimated profit uses the backend formula: <code>total sales − total purchases − total expenses</code> within the selected range.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h2 className="font-semibold">Daily sales</h2>
            {daily.isLoading ? <div className="h-64 skeleton rounded-lg" /> : dailyData.length === 0 ? <EmptyState title="No sales in range" /> : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} minTickGap={24} />
                    <YAxis tick={{ fontSize: 11 }} width={56} />
                    <Tooltip formatter={(v) => formatMoney(v, currency)} />
                    <Line type="monotone" dataKey="total" stroke="#2563eb" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h2 className="font-semibold">Monthly sales</h2>
            {monthly.isLoading ? <div className="h-64 skeleton rounded-lg" /> : monthlyData.length === 0 ? <EmptyState title="No sales in range" /> : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} width={56} />
                    <Tooltip formatter={(v) => formatMoney(v, currency)} />
                    <Bar dataKey="total" fill="#2563eb" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h2 className="font-semibold">Top-selling products</h2>
            {top.isLoading ? <SkeletonRows rows={6} cols={3} /> : topData.length === 0 ? <EmptyState title="No sales recorded" /> : (
              <div className="overflow-x-auto">
                <table className="table table-sm">
                  <thead>
                    <tr className="text-xs text-base-content/60">
                      <th>#</th>
                      <th>Product</th>
                      <th className="text-right">Qty sold</th>
                      <th className="text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topData.map((p, i) => (
                      <tr key={p._id || i}>
                        <td>{i + 1}</td>
                        <td className="font-medium">{p.name || '—'} {p.sku ? <span className="text-xs text-base-content/50">({p.sku})</span> : null}</td>
                        <td className="text-right">{p.totalQuantity}</td>
                        <td className="text-right">{formatMoney(p.totalRevenue, currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h2 className="font-semibold flex items-center gap-2"><AlertTriangle size={16} className="text-warning" /> Low stock report</h2>
            {lowStock.isLoading ? <SkeletonRows rows={6} cols={2} /> : lowItems.length === 0 ? <EmptyState icon={Boxes} title="All stocked well" /> : (
              <div className="overflow-x-auto">
                <table className="table table-sm">
                  <thead>
                    <tr className="text-xs text-base-content/60">
                      <th>Product</th>
                      <th className="text-right">Stock</th>
                      <th className="text-right">Alert</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowItems.map((p) => (
                      <tr key={p._id}>
                        <td className="font-medium">{p.name}{p.sku ? <span className="text-xs text-base-content/50"> ({p.sku})</span> : null}</td>
                        <td className="text-right text-warning font-semibold">{p.stockQuantity}</td>
                        <td className="text-right text-base-content/60">{p.lowStockAlert}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card bg-base-100 border border-base-300 mt-4">
        <div className="card-body">
          <h2 className="font-semibold flex items-center gap-2"><Boxes size={16} className="text-info" /> Current stock report</h2>
          {currentStock.isLoading ? <SkeletonRows rows={8} cols={5} /> : (currentStock.data || []).length === 0 ? (
            <EmptyState icon={Boxes} title="No active products" />
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr className="text-xs text-base-content/60">
                    <th>Product</th>
                    <th className="hidden sm:table-cell">Category</th>
                    <th className="text-right">Stock</th>
                    <th className="text-right hidden sm:table-cell">Purchase value</th>
                    <th className="text-right">Selling value</th>
                  </tr>
                </thead>
                <tbody>
                  {(currentStock.data || []).map((p) => (
                    <tr key={p._id}>
                      <td className="font-medium">{p.name}{p.sku ? <span className="text-xs text-base-content/50"> ({p.sku})</span> : null}</td>
                      <td className="hidden sm:table-cell text-base-content/60">{p.category?.name || '—'}</td>
                      <td className="text-right font-semibold">{p.stockQuantity}</td>
                      <td className="text-right hidden sm:table-cell">{formatMoney((p.stockQuantity || 0) * (p.purchasePrice || 0), currency)}</td>
                      <td className="text-right">{formatMoney((p.stockQuantity || 0) * (p.sellingPrice || 0), currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, sub, icon: Icon, tone }) {
  return (
    <div className="card bg-base-100 border border-base-300">
      <div className="card-body p-4 gap-1">
        <div className="flex items-center justify-between">
          <span className="text-xs text-base-content/60">{label}</span>
          <Icon size={16} className={tone || 'text-base-content/40'} />
        </div>
        <div className="text-xl font-semibold tracking-tight">{value}</div>
        {sub && <div className="text-xs text-base-content/50">{sub}</div>}
      </div>
    </div>
  );
}

function useShopCurrency() {
  return useQuery({
    queryKey: queryKeys.shops(),
    queryFn: async () => (await shopApi.list()).data,
    staleTime: 60 * 1000,
  });
}