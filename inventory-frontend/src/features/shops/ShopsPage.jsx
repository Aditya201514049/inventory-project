import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Store, CheckCircle2, Power, LayoutDashboard } from 'lucide-react';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { EmptyState, ErrorState } from '../../components/ui/States.jsx';
import { SkeletonCards } from '../../components/ui/Skeletons.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import ShopFormDialog from './ShopFormDialog.jsx';
import { useShops, useDeactivateShop } from './shopHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import { useQueryClient } from '@tanstack/react-query';
import { invalidatePrefixes } from '../../utils/invalidation.js';
import { formatDate } from '../../utils/format.js';

export default function ShopsPage() {
  const { data: shops = [], isLoading, isError, refetch } = useShops();
  const deactivate = useDeactivateShop();
  const activeShopId = useShopStore((s) => s.activeShopId);
  const setActiveShop = useShopStore((s) => s.setActiveShop);
  const qc = useQueryClient();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }
  function openEdit(shop) {
    setEditing(shop);
    setFormOpen(true);
  }

  function makeActive(shop) {
    if (shop._id === activeShopId) return;
    setActiveShop(shop._id);
    invalidatePrefixes(qc, [
      'categories', 'products', 'suppliers', 'customers',
      'purchases', 'sales', 'expenses', 'stock-movements', 'reports',
    ]);
  }

  const targets = confirmId ? shops.find((s) => s._id === confirmId) : null;

  return (
    <div>
      <PageHeader
        title="Shops"
        subtitle="Create and manage the shops you own"
        actions={
          <button className="btn btn-primary btn-sm gap-2" onClick={openCreate}>
            <Plus size={16} /> New shop
          </button>
        }
      />

      {isLoading && <SkeletonCards count={3} />}
      {isError && <ErrorState message="Failed to load shops" onRetry={refetch} />}
      {!isLoading && !isError && shops.length === 0 && (
        <EmptyState
          icon={Store}
          title="No shops yet"
          description="Create your first shop to start managing products, purchases, and sales."
          action={
            <button className="btn btn-primary btn-sm gap-2" onClick={openCreate}>
              <Plus size={16} /> Create shop
            </button>
          }
        />
      )}

      {!isLoading && !isError && shops.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {shops.map((shop) => {
            const isActive = shop._id === activeShopId;
            const isInactive = shop.status === 'INACTIVE';
            return (
              <div
                key={shop._id}
                className={`card bg-base-100 border ${
                  isActive ? 'border-primary shadow-md' : 'border-base-300'
                }`}
              >
                <div className="card-body gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="grid place-content-center w-10 h-10 rounded-xl bg-primary/10 text-primary shrink-0">
                        <Store size={18} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold truncate">{shop.name}</h3>
                        <p className="text-xs text-base-content/50">
                          Created {formatDate(shop.createdAt)}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={shop.status} />
                  </div>

                  <div className="text-sm text-base-content/70 space-y-0.5">
                    {shop.phone && <div className="truncate">{shop.phone}</div>}
                    {shop.address && <div className="truncate">{shop.address}</div>}
                    <div className="text-base-content/50">Currency: {shop.currency}</div>
                  </div>

                  <div className="card-actions justify-between items-center mt-1">
                    {isActive ? (
                      <span className="badge badge-primary badge-sm gap-1">
                        <CheckCircle2 size={12} /> Active
                      </span>
                    ) : (
                      <button
                        className="btn btn-ghost btn-xs gap-1"
                        onClick={() => makeActive(shop)}
                        disabled={isInactive}
                        title={isInactive ? 'Inactive shop' : 'Set as active shop'}
                      >
                        <Power size={12} /> Set active
                      </button>
                    )}
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/app/dashboard`}
                        className="btn btn-ghost btn-xs btn-square"
                        title="Open dashboard"
                        onClick={() => makeActive(shop)}
                      >
                        <LayoutDashboard size={14} />
                      </Link>
                      <button
                        className="btn btn-ghost btn-xs btn-square"
                        onClick={() => openEdit(shop)}
                        title="Edit"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="btn btn-ghost btn-xs btn-square text-error"
                        onClick={() => setConfirmId(shop._id)}
                        title="Deactivate"
                      >
                        <Power size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ShopFormDialog open={formOpen} onClose={() => setFormOpen(false)} shop={editing} />

      <ConfirmDialog
        open={!!confirmId}
        title={`Deactivate ${targets?.name || 'shop'}?`}
        message="The shop will be marked inactive. You can reactivate it later. Existing records are preserved."
        confirmText="Deactivate"
        loading={deactivate.isPending}
        onCancel={() => setConfirmId(null)}
        onConfirm={() =>
          deactivate.mutate(confirmId, { onSuccess: () => setConfirmId(null) })
        }
      />
    </div>
  );
}