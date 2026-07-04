import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  TrendingUp, ShoppingCart, Wallet, Banknote, Boxes, AlertTriangle,
  Package,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { ErrorState, EmptyState } from '../../components/ui/States.jsx';
import { SkeletonStatCards, SkeletonRows } from '../../components/ui/Skeletons.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';

import { useShopStore } from '../../stores/shopStore.js';
import { reportApi, saleApi, purchaseApi, shopApi } from '../../api/endpoints.js';
import { queryKeys } from '../../utils/queryKeys.js';
import { formatMoney, formatDate } from '../../utils/format.js';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';

export default function DashboardPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);

  if (!activeShopId) return <EmptyShopState />;

  return <DashboardContent shopId={activeShopId} />;
}

function DashboardContent({ shopId }) {
  const summary = useQuery({
    queryKey: queryKeys.reportSummary(shopId),
    queryFn: async () => (await reportApi.summary(shopId)).data,
  });
  const lowStock = useQuery({
    queryKey: queryKeys.reportLowStock(shopId),
    queryFn: async () => (await reportApi.lowStock(shopId)).data,
  });
  const daily = useQuery({
    queryKey: queryKeys.reportDailySales(shopId),
    queryFn: async () => (await reportApi.dailySales(shopId)).data,
  });
  const topProducts = useQuery({
    queryKey: queryKeys.reportTopProducts(shopId, { limit: 5 }),
    queryFn: async () => (await reportApi.topProducts(shopId, { limit: 5 })).data,
  });
  const recentSales = useQuery({
    queryKey: queryKeys.sales(shopId, { limit: 5 }),
    queryFn: async () => {
      const r = await saleApi.listByShop(shopId, { limit: 5 });
      return { items: r.data, meta: r.meta };
    },
  });
  const recentPurchases = useQuery({
    queryKey: queryKeys.purchases(shopId, { limit: 5 }),
    queryFn: async () => {
      const r = await purchaseApi.listByShop(shopId, { limit: 5 });
      return { items: r.data, meta: r.meta };
    },
  });

  // Find currency from the shops list
  const shopsQuery = useShopCurrency(shopId);
  const currency = shopsQuery.currency;

  const anyError =
    summary.isError || lowStock.isError || daily.isError || topProducts.isError;

  if (summary.isLoading) {
    return (
      <div>
        <PageHeader title="Dashboard" subtitle="Overview of your shop" />
        <SkeletonStatCards count={4} />
        <div className="mt-6"><SkeletonRows rows={4} cols={4} /></div>
      </div>
    );
  }
  if (anyError && !summary.data) {
    return (
      <div>
        <PageHeader title="Dashboard" subtitle="Overview of your shop" />
        <ErrorState message="Failed to load dashboard data" onRetry={summary.refetch} />
      </div>
    );
  }

  const s = summary.data || {};
  const lowStockItems = lowStock.data || [];
  const dailyData = (daily.data || []).map((d) => ({ date: d._id, total: d.totalSales, count: d.count }));
  const top = topProducts.data || [];
  const sales = recentSales.data?.items || [];
  const purchases = recentPurchases.data?.items || [];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Overview of your shop" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Total sales"
          value={formatMoney(s.totalSales, currency)}
          sub={`${s.salesCount || 0} sales`}
          icon={TrendingUp}
          tone="text-success"
        />
        <StatCard
          label="Total purchases"
          value={formatMoney(s.totalPurchases, currency)}
          sub={`${s.purchasesCount || 0} purchases`}
          icon={ShoppingCart}
          tone="text-info"
        />
        <StatCard
          label="Total expenses"
          value={formatMoney(s.totalExpenses, currency)}
          sub={`${s.expensesCount || 0} expenses`}
          icon={Wallet}
          tone="text-error"
        />
        <StatCard
          label="Estimated profit"
          value={formatMoney(s.estimatedProfit, currency)}
          sub="sales − purchases − expenses"
          icon={Banknote}
          tone={s.estimatedProfit >= 0 ? 'text-primary' : 'text-error'}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
        <StatCard
          label="Products"
          value={s.totalProducts || 0}
          sub={`${s.totalUnitsInStock || 0} units in stock`}
          icon={Boxes}
          tone="text-secondary"
        />
        <StatCard
          label="Low stock items"
          value={lowStockItems.length}
          sub="items at/below alert"
          icon={AlertTriangle}
          tone="text-warning"
        />
        <StatCard
          label="Stock value (purchase)"
          value={formatMoney(s.currentStockValue?.purchaseValue, currency)}
          icon={Package}
          tone="text-base-content"
        />
        <StatCard
          label="Stock value (selling)"
          value={formatMoney(s.currentStockValue?.sellingValue, currency)}
          icon={Banknote}
          tone="text-base-content"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
        <div className="card bg-base-100 border border-base-300 lg:col-span-2">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Daily sales</h2>
              <Link to="/app/reports" className="text-xs link link-hover text-primary">
                View reports →
              </Link>
            </div>
            {daily.isLoading ? (
              <div className="h-64 skeleton rounded-lg" />
            ) : dailyData.length === 0 ? (
              <EmptyState title="No sales recorded yet" />
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyData}>
                    <defs>
                      <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} minTickGap={24} />
                    <YAxis tick={{ fontSize: 11 }} width={56} />
                    <Tooltip
                      formatter={(v) => formatMoney(v, currency)}
                      labelStyle={{ fontSize: 12 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="total"
                      stroke="#2563eb"
                      fill="url(#salesGradient)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h2 className="font-semibold flex items-center gap-2">
              <AlertTriangle size={16} className="text-warning" /> Low stock
            </h2>
            {lowStock.isLoading ? (
              <SkeletonRows rows={4} cols={2} />
            ) : lowStockItems.length === 0 ? (
              <EmptyState title="All good" description="No low-stock items." />
            ) : (
              <ul className="menu menu-sm w-full">
                {lowStockItems.slice(0, 6).map((p) => (
                  <li key={p._id} className="flex items-center justify-between border-b border-base-200 last:border-0 py-1.5">
                    <div className="min-w-0">
                      <div className="truncate text-sm">{p.name}</div>
                      <div className="text-xs text-base-content/50">{p.sku || '—'}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-warning">{p.stockQuantity}</div>
                      <div className="text-xs text-base-content/40">/ {p.lowStockAlert}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/app/products/low-stock" className="text-xs link link-hover text-primary mt-2">
              See all low stock →
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h2 className="font-semibold">Recent sales</h2>
            {recentSales.isLoading ? (
              <SkeletonRows rows={4} cols={2} />
            ) : sales.length === 0 ? (
              <EmptyState title="No sales yet" />
            ) : (
              <ul className="menu menu-sm w-full">
                {sales.map((sale) => (
                  <li key={sale._id} className="flex items-center justify-between border-b border-base-200 last:border-0 py-1.5">
                    <div className="min-w-0">
                      <Link to={`/app/sales/${sale._id}`} className="truncate text-sm font-medium">
                        {sale.invoiceNo}
                      </Link>
                      <div className="text-xs text-base-content/50">
                        {formatDate(sale.saleDate)} · {sale.customer ? 'Customer' : 'Walk-in'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">{formatMoney(sale.totalAmount, currency)}</div>
                      <StatusBadge status={sale.paymentStatus} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/app/sales" className="text-xs link link-hover text-primary mt-2">
              View all sales →
            </Link>
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h2 className="font-semibold">Recent purchases</h2>
            {recentPurchases.isLoading ? (
              <SkeletonRows rows={4} cols={2} />
            ) : purchases.length === 0 ? (
              <EmptyState title="No purchases yet" />
            ) : (
              <ul className="menu menu-sm w-full">
                {purchases.map((p) => (
                  <li key={p._id} className="flex items-center justify-between border-b border-base-200 last:border-0 py-1.5">
                    <div className="min-w-0">
                      <Link to={`/app/purchases/${p._id}`} className="truncate text-sm font-medium">
                        {p.purchaseNo}
                      </Link>
                      <div className="text-xs text-base-content/50">
                        {formatDate(p.purchaseDate)} · {p.supplier?.name || '—'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">{formatMoney(p.totalAmount, currency)}</div>
                      <StatusBadge status={p.paymentStatus} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/app/purchases" className="text-xs link link-hover text-primary mt-2">
              View all purchases →
            </Link>
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h2 className="font-semibold">Top products</h2>
            {topProducts.isLoading ? (
              <SkeletonRows rows={4} cols={2} />
            ) : top.length === 0 ? (
              <EmptyState title="No data yet" />
            ) : (
              <ul className="menu menu-sm w-full">
                {top.map((p, i) => (
                  <li key={p._id} className="flex items-center justify-between border-b border-base-200 last:border-0 py-1.5">
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="grid place-content-center w-5 h-5 rounded bg-base-200 text-[10px]">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm">{p.name || '—'}</div>
                        <div className="text-xs text-base-content/50">{p.sku || ''}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold">{p.totalQuantity} sold</div>
                      <div className="text-xs text-base-content/50">{formatMoney(p.totalRevenue, currency)}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, icon: Icon, tone }) {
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

// Get the active shop's currency from the shops list.
function useShopCurrency(shopId) {
  const shops = useQuery({
    queryKey: queryKeys.shops(),
    queryFn: async () => (await shopApi.list()).data,
    staleTime: 60 * 1000,
  });
  return {
    currency: shops.data?.find((s) => s._id === shopId)?.currency || 'USD',
  };
}