import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Store } from 'lucide-react';
import { Field } from '../../components/forms/Field.jsx';
import { useCreateShop, useUpdateShop } from './shopHooks.js';

const defaults = {
  name: '',
  phone: '',
  address: '',
  currency: 'USD',
  status: 'ACTIVE',
};

export default function ShopFormDialog({ open, onClose, shop }) {
  const isEdit = !!shop;
  const create = useCreateShop();
  const update = useUpdateShop();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ defaultValues: defaults });

  useEffect(() => {
    if (open) {
      reset(shop ? { ...defaults, ...shop } : defaults);
    }
  }, [open, shop, reset]);

  const mutation = isEdit ? update : create;
  const pending = mutation.isPending;

  if (!open) return null;

  function onSubmit(values) {
    const payload = {
      name: values.name,
      phone: values.phone || undefined,
      address: values.address || undefined,
      currency: values.currency || 'USD',
    };
    if (isEdit) payload.status = values.status;

    mutation.mutate(isEdit ? { id: shop._id, payload } : payload, {
      onSuccess: () => {
        onClose();
        reset(defaults);
      },
      onError: (err) => {
        if (err?.fieldErrors) {
          Object.entries(err.fieldErrors).forEach(([k, v]) =>
            setError(k, { type: 'server', message: v })
          );
        }
      },
    });
  }

  return (
    <div
      className="modal modal-open"
      role="dialog"
      aria-modal="true"
      onKeyDown={(e) => e.key === 'Escape' && !pending && onClose()}
    >
      <div className="modal-box max-w-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="grid place-content-center w-10 h-10 rounded-xl bg-primary/10 text-primary">
            <Store size={18} />
          </div>
          <h3 className="font-semibold text-base">
            {isEdit ? 'Edit shop' : 'Create a new shop'}
          </h3>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <Field label="Shop name" htmlFor="name" required error={errors.name}>
            <input
              id="name"
              className="input input-bordered w-full"
              placeholder="My Grocery Store"
              {...register('name', { required: 'Shop name is required' })}
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Phone" htmlFor="phone" error={errors.phone}>
              <input
                id="phone"
                className="input input-bordered w-full"
                placeholder="+1 555 000 0000"
                {...register('phone', { maxLength: { value: 30, message: 'Max 30 chars' } })}
              />
            </Field>
            <Field label="Currency" htmlFor="currency" error={errors.currency}>
              <select id="currency" className="select select-bordered w-full" {...register('currency')}>
                {['USD', 'EUR', 'GBP', 'BDT', 'INR', 'PKR', 'AED', 'SAR', 'CAD', 'AUD', 'JPY'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Address" htmlFor="address" error={errors.address}>
            <textarea
              id="address"
              rows={2}
              className="textarea textarea-bordered w-full"
              placeholder="123 Main Street, City"
              {...register('address', { maxLength: { value: 250, message: 'Max 250 characters' } })}
            />
          </Field>
          {isEdit && (
            <Field label="Status" htmlFor="status" error={errors.status}>
              <select id="status" className="select select-bordered w-full" {...register('status')}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </Field>
          )}

          <div className="modal-action">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={pending}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={pending}>
              {pending && <span className="loading loading-spinner loading-xs" />}
              {isEdit ? 'Save changes' : 'Create shop'}
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={() => !pending && onClose()} aria-hidden="true" />
    </div>
  );
}