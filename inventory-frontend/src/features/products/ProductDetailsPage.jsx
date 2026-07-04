import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Pencil, ArrowDownUp, Power, Boxes } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { ErrorState } from '../../components/ui/States.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import StockAdjustDialog from './StockAdjustDialog.jsx';
import { useProduct, useDeactivateProduct } from './productHooks.js';
import { stockMovementApi } from '../../api/endpoints.js';
import { useShopStore } from '../../stores/shopStore.js';
import { useShops } from '../shops/shopHooks.js';
import { formatMoney, formatDateTime } from '../../utils/format.js';
import { queryKeys } from '../../utils/queryKeys.js';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const activeShopId = useShopStore((s) => s.activeShopId);
  const { data: product, isLoading, isError, refetch } = useProduct(id);
  const deactivate = useDeactivateProduct(activeShopId);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { data: shops = [] } = useShops();
  const currency = shops.find((s) => s._id === activeShopId)?.currency || 'USD';

  const movements = useQuery({
    queryKey: queryKeys.stockMovementsByProduct(id, { limit: 10 }),
    queryFn: async () => {
      const r = await stockMovementApi.listByProduct(id, { limit: 10 });
      return { items: r.data, meta: r.meta };
    },
    enabled: !!id,
  });

  if (isLoading) return <Spinner label="Loading product…" />;
  if (isError) return <ErrorState message="Product not found" onRetry={refetch} />;

  const low = product.lowStockAlert != null && product.stockQuantity <= product.lowStockAlert;

  return (
    <div>
      <PageHeader
        title={product.name}
        backTo="/app/products"
        subtitle={product.sku || '—'}
        actions={
          <>
            <Link to={`/app/products/${product._id}/edit`} className="btn btn-ghost btn-sm gap-1"><Pencil size={14} /> Edit</Link>
            <button className="btn btn-ghost btn-sm gap-1" onClick={() => setAdjustOpen(true)}><ArrowDownUp size={14} /> Adjust stock</button>
            <button className="btn btn-ghost btn-sm gap-1 text-error" onClick={() => setConfirmOpen(true)}><Power size={14} /> Deactivate</button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card bg-base-100 border border-base-300 lg:col-span-2">
          <div className="card-body">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="grid place-content-center w-10 h-10 rounded-xl bg-primary/10 text-primary"><Boxes size={18} /></div>
              <h3 className="font-semibold">{product.name}</h3>
              <StatusBadge status={product.status} />
              {low && <span className="badge badge-warning badge-xs badge-soft">Low stock</span>}
            </div>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-2 text-sm">
              <Info label="SKU" value={product.sku || '—'} />
              <Info label="Category" value={product.category?.name || '—'} />
              <Info label="Stock" value={product.stockQuantity} />
              <Info label="Low-stock alert" value={product.lowStockAlert} />
              <Info label="Purchase price" value={formatMoney(product.purchasePrice, currency)} />
              <Info label="Selling price" value={formatMoney(product.sellingPrice, currency)} />
              <Info label="Created" value={formatDateTime(product.createdAt)} />
              <Info label="Updated" value={formatDateTime(product.updatedAt)} />
            </dl>
            {product.description && (
              <div className="mt-3">
                <div className="text-xs uppercase tracking-wide text-base-content/50 mb-1">Description</div>
                <p className="text-sm text-base-content/80 whitespace-pre-wrap">{product.description}</p>
              </div>
            )}
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h3 className="font-semibold">Recent stock movements</h3>
            {movements.isLoading && <Spinner className="py-4" />}
            {movements.data?.items?.length === 0 && <p className="text-sm text-base-content/60">No movements yet.</p>}
            {movements.data?.items?.length > 0 && (
              <ul className="list-none space-y-2 mt-1">
                {movements.data.items.map((m) => (
                  <li key={m._id} className="flex items-center justify-between gap-2 text-sm border-b border-base-200 last:border-0 pb-2">
                    <div>
                      <StatusBadge status={m.type} />
                      <div className="text-xs text-base-content/50">{formatDateTime(m.createdAt)}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{m.currentStock}</div>
                      <div className="text-xs text-base-content/50">{m.previousStock} → {m.currentStock}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <StockAdjustDialog shopId={activeShopId} open={adjustOpen} onClose={() => setAdjustOpen(false)} product={product} />
      <ConfirmDialog
        open={confirmOpen} title="Deactivate product?" confirmText="Deactivate" loading={deactivate.isPending}
        message="The product will be hidden from active lists."
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => deactivate.mutate(product._id, { onSuccess: () => setConfirmOpen(false) })}
      />
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-base-content/50">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}