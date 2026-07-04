import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search, Pencil, Power, Mail, Phone, Truck } from 'lucide-react';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { EmptyState, ErrorState } from '../../components/ui/States.jsx';
import { SkeletonCards } from '../../components/ui/Skeletons.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import PartyFormDialog from '../../components/common/PartyFormDialog.jsx';
import { useShopStore } from '../../stores/shopStore.js';
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';
import {
  useSuppliers, useCreateSupplier, useUpdateSupplier, useDeactivateSupplier,
} from './supplierHooks.js';

export default function SuppliersPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const [searchParams, setSearchParams] = useSearchParams();
  const rawSearch = searchParams.get('search') || '';
  const debouncedSearch = useDebouncedValue(rawSearch, 350);
  const status = searchParams.get('status') || '';

  const params = useMemo(() => ({
    search: debouncedSearch || undefined, status: status || undefined,
  }), [debouncedSearch, status]);

  const { data: suppliers = [], isLoading, isError, refetch } = useSuppliers(activeShopId, params);
  const create = useCreateSupplier(activeShopId);
  const update = useUpdateSupplier(activeShopId);
  const deactivate = useDeactivateSupplier(activeShopId);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  if (!activeShopId) return <EmptyShopState />;

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    setSearchParams(next, { replace: true });
  }

  async function onSubmit(payload, { setError, isEdit }) {
    if (isEdit) {
      await update.mutateAsync(
        { id: editing._id, payload: { ...payload, name: payload.name || undefined } },
        { onError: (e) => applyErr(e, setError) }
      );
    } else {
      await create.mutateAsync(payload, {
        onError: (e) => applyErr(e, setError),
      });
    }
    setFormOpen(false);
  }

  return (
    <div>
      <PageHeader title="Suppliers" subtitle="Suppliers for the active shop"
        actions={<button className="btn btn-primary btn-sm gap-2" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus size={16} /> New supplier</button>} />

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <label className="input input-bordered input-sm flex items-center gap-2 w-full sm:max-w-xs">
          <Search size={14} className="opacity-60" />
          <input type="search" placeholder="Search by name" value={rawSearch}
            onChange={(e) => updateParam('search', e.target.value)} />
        </label>
        <select className="select select-bordered select-sm w-full sm:w-44" value={status}
          onChange={(e) => updateParam('status', e.target.value)}>
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {isLoading && <SkeletonCards count={4} />}
      {isError && <ErrorState message="Failed to load suppliers" onRetry={refetch} />}
      {!isLoading && !isError && suppliers.length === 0 && (
        <EmptyState icon={Truck} title="No suppliers" description="Add a supplier to start recording purchases."
          action={<button className="btn btn-primary btn-sm gap-2" onClick={() => { setEditing(null); setFormOpen(true); }}>
            <Plus size={16} /> New supplier</button>} />
      )}
      {!isLoading && !isError && suppliers.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {suppliers.map((s) => (
            <div key={s._id} className="card bg-base-100 border border-base-300">
              <div className="card-body gap-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="grid place-content-center w-10 h-10 rounded-xl bg-primary/10 text-primary">
                      <Truck size={18} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">{s.name}</h3>
                      <StatusBadge status={s.status} />
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button className="btn btn-ghost btn-xs btn-square" title="Edit"
                      onClick={() => { setEditing(s); setFormOpen(true); }}><Pencil size={14} /></button>
                    <button className="btn btn-ghost btn-xs btn-square text-error" title="Deactivate"
                      onClick={() => setConfirmId(s._id)}><Power size={14} /></button>
                  </div>
                </div>
                <div className="text-sm text-base-content/70 space-y-1">
                  {s.phone && <div className="flex items-center gap-2"><Phone size={13} className="opacity-60" /> {s.phone}</div>}
                  {s.email && <div className="flex items-center gap-2 truncate"><Mail size={13} className="opacity-60" /> {s.email}</div>}
                  {s.address && <div className="text-base-content/50 truncate">{s.address}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <PartyFormDialog open={formOpen} onClose={() => setFormOpen(false)} party={editing}
        entityLabel="Supplier" onSubmit={onSubmit} pending={create.isPending || update.isPending} />
      <ConfirmDialog open={!!confirmId} title="Deactivate supplier?" confirmText="Deactivate"
        loading={deactivate.isPending}
        onCancel={() => setConfirmId(null)}
        onConfirm={() => deactivate.mutate(confirmId, { onSuccess: () => setConfirmId(null) })} />
    </div>
  );
}

function applyErr(err, setError) {
  if (err?.fieldErrors) {
    Object.entries(err.fieldErrors).forEach(([k, v]) => setError(k, { type: 'server', message: v }));
  }
}