import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Wallet } from 'lucide-react';
import { Field } from '../../components/forms/Field.jsx';
import {
  useCreateExpense, useUpdateExpense,
} from './expenseHooks.js';
import { EXPENSE_CATEGORY_OPTIONS, PAYMENT_METHOD_OPTIONS } from '../../utils/constants.js';
import { toDateInput, toStartOfDay } from '../../utils/format.js';

const defaults = {
  title: '',
  amount: '0',
  expenseDate: '',
  category: 'Others',
  paymentMethod: 'CASH',
  note: '',
};

export default function ExpenseFormDialog({ shopId, open, onClose, expense }) {
  const isEdit = !!expense;
  const create = useCreateExpense(shopId);
  const update = useUpdateExpense(shopId);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ defaultValues: defaults });

  useEffect(() => {
    if (open) {
      reset(expense ? {
        ...defaults,
        ...expense,
        amount: String(expense.amount ?? '0'),
        expenseDate: expense.expenseDate ? toDateInput(expense.expenseDate) : '',
      } : { ...defaults, expenseDate: toDateInput(new Date()) });
    }
  }, [open, expense, reset]);

  if (!open) return null;
  const mutation = isEdit ? update : create;
  const pending = mutation.isPending;

  function onSubmit(values) {
    const payload = {
      title: values.title,
      amount: Number(values.amount),
      category: values.category,
      paymentMethod: values.paymentMethod,
      note: values.note || undefined,
      expenseDate: values.expenseDate ? toStartOfDay(values.expenseDate) : undefined,
    };
    mutation.mutate(isEdit ? { id: expense._id, payload } : payload, {
      onSuccess: () => { onClose(); reset(defaults); },
      onError: (err) => {
        if (err?.fieldErrors) {
          Object.entries(err.fieldErrors).forEach(([k, v]) => setError(k, { type: 'server', message: v }));
        }
      },
    });
  }

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true"
      onKeyDown={(e) => e.key === 'Escape' && !pending && onClose()}>
      <div className="modal-box max-w-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="grid place-content-center w-10 h-10 rounded-xl bg-primary/10 text-primary"><Wallet size={18} /></div>
          <h3 className="font-semibold text-base">{isEdit ? 'Edit expense' : 'New expense'}</h3>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <Field label="Title" htmlFor="title" required error={errors.title}>
            <input id="title" className="input input-bordered w-full" placeholder="e.g. June rent"
              {...register('title', { required: 'Title is required', maxLength: { value: 150, message: 'Max 150 chars' } })} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Amount" htmlFor="amount" required error={errors.amount}>
              <input id="amount" type="number" min="0" step="0.01" className="input input-bordered w-full"
                {...register('amount', {
                  required: 'Amount is required',
                  validate: (v) => Number(v) >= 0 || 'Cannot be negative',
                })} />
            </Field>
            <Field label="Date" htmlFor="expenseDate" error={errors.expenseDate}>
              <input id="expenseDate" type="date" className="input input-bordered w-full" {...register('expenseDate')} />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Category" htmlFor="category" error={errors.category}>
              <select id="category" className="select select-bordered w-full" {...register('category')}>
                {EXPENSE_CATEGORY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </Field>
            <Field label="Payment method" htmlFor="paymentMethod" error={errors.paymentMethod}>
              <select id="paymentMethod" className="select select-bordered w-full" {...register('paymentMethod')}>
                {PAYMENT_METHOD_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Note" htmlFor="note" error={errors.note}>
            <textarea id="note" rows={2} className="textarea textarea-bordered w-full"
              {...register('note', { maxLength: { value: 500, message: 'Max 500 chars' } })} />
          </Field>
          <div className="modal-action">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={pending}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={pending}>
              {pending && <span className="loading loading-spinner loading-xs" />}
              {isEdit ? 'Save changes' : 'Create'}
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={() => !pending && onClose()} aria-hidden="true" />
    </div>
  );
}