import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { ArrowDownUp } from 'lucide-react';
import { Field } from '../../components/forms/Field.jsx';
import { useStockAdjust } from './productHooks.js';

export default function StockAdjustDialog({ shopId, open, onClose, product }) {
  const adjust = useStockAdjust(shopId);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: { type: 'ADJUSTMENT_IN', quantity: 1, note: '' },
  });

  const type = watch('type');
  const qty = watch('quantity');

  useEffect(() => {
    if (open) reset({ type: 'ADJUSTMENT_IN', quantity: 1, note: '' });
  }, [open, reset]);

  if (!open || !product) return null;

  const currentStock = product.stockQuantity ?? 0;
  const resultingStock =
    type === 'ADJUSTMENT_IN'
      ? currentStock + (Number(qty) || 0)
      : currentStock - (Number(qty) || 0);

  function onSubmit(values) {
    const payload = {
      product: product._id,
      type: values.type,
      quantity: Number(values.quantity),
      note: values.note || undefined,
    };
    if (values.type === 'ADJUSTMENT_OUT' && Number(values.quantity) > currentStock) {
      setError('quantity', { type: 'client', message: 'Quantity exceeds current stock' });
      return;
    }
    adjust.mutate(payload, { onSuccess: () => { onClose(); reset(); } });
  }

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true"
      onKeyDown={(e) => e.key === 'Escape' && !adjust.isPending && onClose()}>
      <div className="modal-box max-w-md">
        <div className="flex items-center gap-3 mb-4">
          <div className="grid place-content-center w-10 h-10 rounded-xl bg-primary/10 text-primary">
            <ArrowDownUp size={18} />
          </div>
          <h3 className="font-semibold text-base">Adjust stock</h3>
        </div>
        <p className="text-sm text-base-content/60 -mt-2 mb-4">
          <span className="font-medium">{product.name}</span> — current stock: {' '}
          <span className="font-semibold">{currentStock}</span>
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <Field label="Direction" htmlFor="type" required error={errors.type}>
            <select id="type" className="select select-bordered w-full" {...register('type')}>
              <option value="ADJUSTMENT_IN">Increase</option>
              <option value="ADJUSTMENT_OUT">Decrease</option>
            </select>
          </Field>
          <Field label="Quantity" htmlFor="quantity" required error={errors.quantity}>
            <input id="quantity" type="number" min="1" step="1" className="input input-bordered w-full"
              {...register('quantity', {
                required: 'Quantity is required',
                valueAsNumber: true,
                validate: (v) => (Number.isFinite(v) && v >= 1) || 'Must be at least 1',
              })} />
          </Field>
          <Field label="Note" htmlFor="note" error={errors.note}>
            <textarea id="note" rows={2} className="textarea textarea-bordered w-full"
              placeholder="Reason for adjustment"
              {...register('note', { maxLength: { value: 300, message: 'Max 300 chars' } })} />
          </Field>
          <div className="alert alert-info py-2">
            <span className="text-sm">
              Resulting stock: <span className="font-semibold">{resultingStock}</span>
            </span>
          </div>
          <div className="modal-action">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={adjust.isPending}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={adjust.isPending}>
              {adjust.isPending && <span className="loading loading-spinner loading-xs" />}
              Apply adjustment
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={() => !adjust.isPending && onClose()} aria-hidden="true" />
    </div>
  );
}