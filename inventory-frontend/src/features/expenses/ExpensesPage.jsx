import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Wallet } from 'lucide-react';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { EmptyState, ErrorState } from '../../components/ui/States.jsx';
import { SkeletonRows } from '../../components/ui/Skeletons.jsx';
import Pager from '../../components/ui/Pager.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import ExpenseFormDialog from './ExpenseFormDialog.jsx';
import { useExpenses, useDeleteExpense } from './expenseHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import { useShops } from '../shops/shopHooks.js';
import { formatMoney, formatDate, toStartOfDay, toEndOfDay } from '../../utils/format.js';
import { EXPENSE_CATEGORY_OPTIONS } from '../../utils/constants.js';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';

const PAGE_SIZE = 10;

export default function ExpensesPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const startDate = searchParams.get('startDate') || '';
  const endDate = searchParams.get('endDate') || '';
  const page = Number(searchParams.get('page') || 1);
  const { data: shops = [] } = useShops();
  const currency = shops.find((s) => s._id === activeShopId)?.currency || 'USD';

  const params = useMemo(() => ({
    category: category || undefined,
    startDate: startDate ? toStartOfDay(startDate) : undefined,
    endDate: endDate ? toEndOfDay(endDate) : undefined,
    page, limit: PAGE_SIZE,
  }), [category, startDate, endDate, page]);

  const { data, isLoading, isError, refetch } = useExpenses(activeShopId, params);
  const remove = useDeleteExpense(activeShopId);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  if (!activeShopId) return <EmptyShopState />;

  function updateParam(key, value, resetPage = true) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: true });
  }
  function setPage(p) { updateParam('page', p > 1 ? p : '', false); }

  const items = data?.items || [];
  const meta = data?.meta;

  return (
    <div>
      <PageHeader title="Expenses" subtitle="Track shop expenses"
        actions={<button className="btn btn-primary btn-sm gap-2" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus size={16} /> New expense</button>} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
        <select className="select select-bordered select-sm w-full" value={category}
          onChange={(e) => updateParam('category', e.target.value)}>
          <option value="">All categories</option>
          {EXPENSE_CATEGORY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <input type="date" className="input input-bordered input-sm w-full" value={startDate}
          onChange={(e) => updateParam('startDate', e.target.value)} aria-label="Start date" />
        <input type="date" className="input input-bordered input-sm w-full" value={endDate}
          onChange={(e) => updateParam('endDate', e.target.value)} aria-label="End date" />
      </div>

      <div className="card bg-base-100 border border-base-300">
        {isLoading && <SkeletonRows rows={8} cols={5} />}
        {isError && <ErrorState message="Failed to load expenses" onRetry={refetch} />}
        {!isLoading && !items.length && !isError && (
          <EmptyState icon={Wallet} title="No expenses" description="Record rent, salary, electricity and other costs."
            action={<button className="btn btn-primary btn-sm gap-2" onClick={() => { setEditing(null); setFormOpen(true); }}>
              <Plus size={16} /> New expense</button>} />
        )}
        {!isLoading && items.length > 0 && !isError && (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr className="text-xs text-base-content/60">
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th className="hidden sm:table-cell">Method</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((e) => (
                  <tr key={e._id} className="hover:bg-base-200/50">
                    <td className="font-medium">{e.title}</td>
                    <td><span className="badge badge-soft badge-sm">{e.category}</span></td>
                    <td className="text-base-content/60">{formatDate(e.expenseDate)}</td>
                    <td className="hidden sm:table-cell text-base-content/60">{e.paymentMethod}</td>
                    <td className="text-right font-medium">{formatMoney(e.amount, currency)}</td>
                    <td>
                      <div className="flex items-center gap-1 justify-end">
                        <button className="btn btn-ghost btn-xs btn-square" title="Edit" onClick={() => { setEditing(e); setFormOpen(true); }}><Pencil size={14} /></button>
                        <button className="btn btn-ghost btn-xs btn-square text-error" title="Delete" onClick={() => setConfirmId(e._id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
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

      <ExpenseFormDialog shopId={activeShopId} open={formOpen} onClose={() => setFormOpen(false)} expense={editing} />
      <ConfirmDialog open={!!confirmId} title="Delete expense?" message="This permanently deletes the expense record."
        confirmText="Delete" loading={remove.isPending}
        onCancel={() => setConfirmId(null)}
        onConfirm={() => remove.mutate(confirmId, { onSuccess: () => setConfirmId(null) })} />
    </div>
  );
}