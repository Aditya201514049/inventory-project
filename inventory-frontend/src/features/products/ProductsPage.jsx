import { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Plus, Search, Pencil, Power, Eye, ArrowDownUp, Boxes } from 'lucide-react';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { EmptyState, ErrorState } from '../../components/ui/States.jsx';
import { SkeletonRows } from '../../components/ui/Skeletons.jsx';
import Pager from '../../components/ui/Pager.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import ProductFormDialog from './ProductFormDialog.jsx';
import StockAdjustDialog from './StockAdjustDialog.jsx';
import { useProducts, useDeactivateProduct } from './productHooks.js';
import { useCategories } from '../categories/categoryHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';
import { formatMoney } from '../../utils/format.js';
import { useShops } from '../shops/shopHooks.js';

const PAGE_SIZE = 10;

export default function ProductsPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const [searchParams, setSearchParams] = useSearchParams();
  const rawSearch = searchParams.get('search') || '';
  const debouncedSearch = useDebouncedValue(rawSearch, 350);
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const page = Number(searchParams.get('page') || 1);

  const params = useMemo(() => ({
    search: debouncedSearch || undefined,
    category: category || undefined,
    status: status || undefined,
    page,
    limit: PAGE_SIZE,
  }), [debouncedSearch, category, status, page]);

  const { data, isLoading, isError, refetch } = useProducts(activeShopId, params);
  const deactivate = useDeactivateProduct(activeShopId);
  const { data: categories = [] } = useCategories(activeShopId, { status: 'ACTIVE' });
  const { data: shops = [] } = useShops();
  const currency = shops.find((s) => s._id === activeShopId)?.currency || 'USD';

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [adjustProduct, setAdjustProduct] = useState(null);

  function updateParam(key, value, resetPage = true) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: true });
  }
  function setPage(p) { updateParam('page', p > 1 ? p : '', false); }

  if (!activeShopId) return <EmptyShopState />;

  const items = data?.items || [];
  const meta = data?.meta;

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle="Manage products for the active shop"
        actions={
          <button className="btn btn-primary btn-sm gap-2" onClick={() => { setEditing(null); setFormOpen(true); }}>
            <Plus size={16} /> New product
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <label className="input input-bordered input-sm flex items-center gap-2 w-full flex-1">
          <Search size={14} className="opacity-60" />
          <input
            type="search"
            placeholder="Search by name or SKU"
            value={rawSearch}
            onChange={(e) => updateParam('search', e.target.value)}
          />
        </label>
        <select className="select select-bordered select-sm w-full sm:w-48"
          value={category} onChange={(e) => updateParam('category', e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select className="select select-bordered select-sm w-full sm:w-40"
          value={status} onChange={(e) => updateParam('status', e.target.value)}>
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <div className="card bg-base-100 border border-base-300">
        {isLoading && <SkeletonRows rows={8} cols={6} />}
        {isError && <ErrorState message="Failed to load products" onRetry={refetch} />}
        {!isLoading && !isError && items.length === 0 && (
          <EmptyState icon={Boxes} title="No products" description="Add your first product to start tracking stock."
            action={<button className="btn btn-primary btn-sm gap-2" onClick={() => { setEditing(null); setFormOpen(true); }}>
              <Plus size={16} /> New product</button>} />
        )}
        {!isLoading && !isError && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr className="text-xs text-base-content/60">
                  <th>Name</th>
                  <th className="hidden sm:table-cell">SKU</th>
                  <th className="hidden md:table-cell">Category</th>
                  <th className="text-right">Stock</th>
                  <th className="text-right hidden sm:table-cell">Selling</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => {
                  const low = p.lowStockAlert != null && p.stockQuantity <= p.lowStockAlert;
                  return (
                    <tr key={p._id} className="hover:bg-base-200/50">
                      <td>
                        <Link to={`/app/products/${p._id}`} className="font-medium hover:link">{p.name}</Link>
                      </td>
                      <td className="hidden sm:table-cell text-base-content/60">{p.sku || '—'}</td>
                      <td className="hidden md:table-cell text-base-content/60">{p.category?.name || '—'}</td>
                      <td className="text-right">
                        <span className={`font-semibold ${low ? 'text-warning' : ''}`}>{p.stockQuantity}</span>
                      </td>
                      <td className="text-right hidden sm:table-cell">{formatMoney(p.sellingPrice, currency)}</td>
                      <td><StatusBadge status={p.status} /></td>
                      <td>
                        <div className="flex items-center gap-1 justify-end">
                          <button className="btn btn-ghost btn-xs btn-square" title="Adjust stock" onClick={() => setAdjustProduct(p)}>
                            <ArrowDownUp size={14} />
                          </button>
                          <Link to={`/app/products/${p._id}`} className="btn btn-ghost btn-xs btn-square" title="View">
                            <Eye size={14} />
                          </Link>
                          <button className="btn btn-ghost btn-xs btn-square" title="Edit" onClick={() => { setEditing(p); setFormOpen(true); }}>
                            <Pencil size={14} />
                          </button>
                          <button className="btn btn-ghost btn-xs btn-square text-error" title="Deactivate" onClick={() => setConfirmId(p._id)}>
                            <Power size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {meta && <div className="p-4 border-t border-base-200">
          <Pager page={meta.page} totalPages={meta.totalPages} total={meta.total} limit={meta.limit} onChange={setPage} />
        </div>}
      </div>

      <ProductFormDialog open={formOpen} onClose={() => setFormOpen(false)} product={editing} />
      <StockAdjustDialog shopId={activeShopId} open={!!adjustProduct} onClose={() => setAdjustProduct(null)} product={adjustProduct} />
      <ConfirmDialog
        open={!!confirmId} title="Deactivate product?" message="The product will be hidden from active lists. Existing records are kept."
        confirmText="Deactivate" loading={deactivate.isPending}
        onCancel={() => setConfirmId(null)}
        onConfirm={() => deactivate.mutate(confirmId, { onSuccess: () => setConfirmId(null) })}
      />
    </div>
  );
}