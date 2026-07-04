import { useState } from 'react';
import { Pencil, Store, AlertTriangle } from 'lucide-react';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { ErrorState } from '../../components/ui/States.jsx';
import { SkeletonStatCards } from '../../components/ui/Skeletons.jsx';
import ShopFormDialog from './ShopFormDialog.jsx';
import { useShop } from './shopHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { formatDate } from '../../utils/format.js';

export default function ShopSettingsPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const [formOpen, setFormOpen] = useState(false);
  const { data: shop, isLoading, isError, refetch } = useShop(activeShopId);

  return (
    <div>
      <PageHeader
        title="Shop settings"
        subtitle="Edit your active shop details"
        actions={
          <button
            className="btn btn-primary btn-sm gap-2"
            onClick={() => setFormOpen(true)}
            disabled={!shop}
          >
            <Pencil size={16} /> Edit shop
          </button>
        }
      />

      {!activeShopId && (
        <div className="alert alert-warning">
          <AlertTriangle size={18} /> Select an active shop first.
        </div>
      )}
      {isLoading && <SkeletonStatCards count={2} />}
      {isError && <ErrorState message="Failed to load shop" onRetry={refetch} />}
      {shop && (
        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <div className="flex items-center gap-3 mb-2">
              <div className="grid place-content-center w-12 h-12 rounded-xl bg-primary/10 text-primary">
                <Store size={20} />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold">{shop.name}</h2>
                <StatusBadge status={shop.status} />
              </div>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <Info label="Phone" value={shop.phone || '—'} />
              <Info label="Address" value={shop.address || '—'} />
              <Info label="Currency" value={shop.currency} />
              <Info label="Created" value={formatDate(shop.createdAt)} />
              <Info label="Updated" value={formatDate(shop.updatedAt)} />
            </dl>
            <div className="divider my-2" />
            <p className="text-xs text-base-content/50">
              Currency is used to format money across the app. Changing the currency
              does not convert existing amounts.
            </p>
          </div>
        </div>
      )}

      {shop && (
        <ShopFormDialog open={formOpen} onClose={() => setFormOpen(false)} shop={shop} />
      )}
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