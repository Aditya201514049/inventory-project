import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowDownUp, Boxes } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { EmptyState, ErrorState } from '../../components/ui/States.jsx';
import { SkeletonRows } from '../../components/ui/Skeletons.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import StockAdjustDialog from './StockAdjustDialog.jsx';
import { useState } from 'react';
import { useLowStock } from './productHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';

export default function LowStockPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const [adjustProduct, setAdjustProduct] = useState(null);
  const { data: products = [], isLoading, isError, refetch } = useLowStock(activeShopId);

  if (!activeShopId) return <EmptyShopState />;

  return (
    <div>
      <PageHeader
        title="Low stock"
        subtitle="Products at or below their low-stock alert threshold"
        actions={<Link to="/app/products" className="btn btn-sm btn-ghost gap-2"><Boxes size={16} /> All products</Link>}
      />

      <div className="card bg-base-100 border border-base-300">
        {isLoading && <SkeletonRows rows={6} cols={4} />}
        {isError && <ErrorState message="Failed to load low-stock items" onRetry={refetch} />}
        {!isLoading && !isError && products.length === 0 && (
          <EmptyState icon={AlertTriangle} title="All stocked well" description="No products are at or below their low-stock alert." />
        )}
        {!isLoading && !isError && products.length > 0 && (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr className="text-xs text-base-content/60">
                  <th>Name</th>
                  <th className="hidden sm:table-cell">SKU</th>
                  <th className="hidden md:table-cell">Category</th>
                  <th className="text-right">Stock</th>
                  <th className="text-right">Alert</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-base-200/50">
                    <td><Link to={`/app/products/${p._id}`} className="font-medium hover:link">{p.name}</Link></td>
                    <td className="hidden sm:table-cell text-base-content/60">{p.sku || '—'}</td>
                    <td className="hidden md:table-cell text-base-content/60">{p.category?.name || '—'}</td>
                    <td className="text-right font-semibold text-warning">{p.stockQuantity}</td>
                    <td className="text-right text-base-content/60">{p.lowStockAlert}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td className="text-right">
                      <button className="btn btn-ghost btn-xs btn-square" title="Adjust stock" onClick={() => setAdjustProduct(p)}>
                        <ArrowDownUp size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <StockAdjustDialog shopId={activeShopId} open={!!adjustProduct} onClose={() => setAdjustProduct(null)} product={adjustProduct} />
    </div>
  );
}