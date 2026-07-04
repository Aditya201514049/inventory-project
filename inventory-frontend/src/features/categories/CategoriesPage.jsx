import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Tags, Search, Power } from 'lucide-react';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { EmptyState, ErrorState } from '../../components/ui/States.jsx';
import { SkeletonRows } from '../../components/ui/Skeletons.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import CategoryFormDialog from './CategoryFormDialog.jsx';
import { useCategories, useDeactivateCategory } from './categoryHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';

export default function CategoriesPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const rawSearch = searchParams.get('search') || '';
  const debouncedSearch = useDebouncedValue(rawSearch, 350);

  const params = useMemo(() => ({
    search: debouncedSearch || undefined,
    status: status || undefined,
  }), [debouncedSearch, status]);

  const { data: categories = [], isLoading, isError, refetch } = useCategories(activeShopId, params);
  const deactivate = useDeactivateCategory(activeShopId);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    setSearchParams(next, { replace: true });
  }

if (!activeShopId) return <EmptyShopState />;

  return (
    <div>
      <PageHeader
        title="Categories"
        subtitle="Flat categories used to classify products"
        actions={
          <button className="btn btn-primary btn-sm gap-2" onClick={() => { setEditing(null); setFormOpen(true); }}>
            <Plus size={16} /> New category
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <label className="input input-bordered input-sm flex items-center gap-2 w-full sm:max-w-xs">
          <Search size={14} className="opacity-60" />
          <input
            type="search"
            placeholder="Search categories"
            value={rawSearch}
            onChange={(e) => updateParam('search', e.target.value)}
          />
        </label>
        <select
          className="select select-bordered select-sm w-full sm:w-44"
          value={status}
          onChange={(e) => updateParam('status', e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <div className="card bg-base-100 border border-base-300">
        {isLoading && <SkeletonRows rows={6} cols={3} />}
        {isError && <ErrorState message="Failed to load categories" onRetry={refetch} />}
        {!isLoading && !isError && categories.length === 0 && (
          <EmptyState
            icon={Tags}
            title="No categories"
            description="Create your first category to organize your products."
          />
        )}
        {!isLoading && !isError && categories.length > 0 && (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr className="text-xs text-base-content/60">
                  <th>Name</th>
                  <th className="hidden sm:table-cell">Description</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c._id} className="hover:bg-base-200/50">
                    <td className="font-medium">{c.name}</td>
                    <td className="hidden sm:table-cell text-base-content/60 max-w-xs truncate">
                      {c.description || '—'}
                    </td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          className="btn btn-ghost btn-xs btn-square"
                          onClick={() => { setEditing(c); setFormOpen(true); }}
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          className="btn btn-ghost btn-xs btn-square text-error"
                          onClick={() => setConfirmId(c._id)}
                          title="Deactivate"
                        >
                          <Power size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CategoryFormDialog
        shopId={activeShopId}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        category={editing}
      />
      <ConfirmDialog
        open={!!confirmId}
        title="Deactivate category?"
        message="Products remain assigned to this category. You can reactivate it later."
        confirmText="Deactivate"
        loading={deactivate.isPending}
        onCancel={() => setConfirmId(null)}
        onConfirm={() => deactivate.mutate(confirmId, { onSuccess: () => setConfirmId(null) })}
      />
    </div>
  );
}