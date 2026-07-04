import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Boxes } from 'lucide-react';
import { Field } from '../../components/forms/Field.jsx';
import { useCreateProduct, useUpdateProduct } from './productHooks.js';
import { useCategories } from '../categories/categoryHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
const defaults = {
  name: '',
  sku: '',
  category: '',
  purchasePrice: 0,
  sellingPrice: 0,
  stockQuantity: 0,
  lowStockAlert: 5,
  description: '',
  status: 'ACTIVE',
};

export default function ProductFormDialog({ open, onClose, product }) {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const isEdit = !!product;
  const create = useCreateProduct(activeShopId);
  const update = useUpdateProduct(activeShopId, product?._id);

  const { data: categories = [] } = useCategories(activeShopId, { status: 'ACTIVE' });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ defaultValues: defaults });

  useEffect(() => {
    if (open) {
      reset(product ? { ...defaults, ...product } : defaults);
    }
  }, [open, product, reset]);

  const mutation = isEdit ? update : create;
  const pending = mutation.isPending;
  if (!open) return null;

  function onSubmit(values) {
    const payload = {
      name: values.name,
      sku: values.sku || undefined,
      category: values.category,
      purchasePrice: Number(values.purchasePrice),
      sellingPrice: Number(values.sellingPrice),
      lowStockAlert: Number(values.lowStockAlert),
      description: values.description || undefined,
      status: values.status,
    };
    if (!isEdit) payload.stockQuantity = Number(values.stockQuantity);
    mutation.mutate(payload, {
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
    <div className="modal modal-open" role="dialog" aria-modal="true"
      onKeyDown={(e) => e.key === 'Escape' && !pending && onClose()}>
      <div className="modal-box max-w-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="grid place-content-center w-10 h-10 rounded-xl bg-primary/10 text-primary">
            <Boxes size={18} />
          </div>
          <h3 className="font-semibold text-base">{isEdit ? 'Edit product' : 'New product'}</h3>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4" noValidate>
          <Field label="Name" htmlFor="name" required error={errors.name} className="sm:col-span-2">
            <input id="name" className="input input-bordered w-full" placeholder="Product name"
              {...register('name', { required: 'Product name is required',
                maxLength: { value: 150, message: 'Max 150 chars' } })} />
          </Field>
          <Field label="SKU" htmlFor="sku" error={errors.sku} hint="Uppercase, unique per shop">
            <input id="sku" className="input input-bordered w-full uppercase" placeholder="SKU-001"
              {...register('sku', { maxLength: { value: 50, message: 'Max 50 chars' } })} />
          </Field>
          <Field label="Category" htmlFor="category" required error={errors.category}>
            <select id="category" className="select select-bordered w-full" {...register('category', { required: 'Category is required' })}>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Purchase price" htmlFor="purchasePrice" required error={errors.purchasePrice}>
            <input id="purchasePrice" type="number" min="0" step="0.01" className="input input-bordered w-full"
              {...register('purchasePrice', { required: 'Required', valueAsNumber: true,
                validate: (v) => v >= 0 || 'Cannot be negative' })} />
          </Field>
          <Field label="Selling price" htmlFor="sellingPrice" required error={errors.sellingPrice}>
            <input id="sellingPrice" type="number" min="0" step="0.01" className="input input-bordered w-full"
              {...register('sellingPrice', { required: 'Required', valueAsNumber: true,
                validate: (v) => v >= 0 || 'Cannot be negative' })} />
          </Field>
          {!isEdit && (
            <Field label="Stock quantity" htmlFor="stockQuantity" required error={errors.stockQuantity}>
              <input id="stockQuantity" type="number" min="0" step="1" className="input input-bordered w-full"
                {...register('stockQuantity', { required: 'Required', valueAsNumber: true,
                  validate: (v) => v >= 0 || 'Cannot be negative' })} />
            </Field>
          )}
          <Field label="Low stock alert" htmlFor="lowStockAlert" error={errors.lowStockAlert}>
            <input id="lowStockAlert" type="number" min="0" step="1" className="input input-bordered w-full"
              {...register('lowStockAlert', { valueAsNumber: true,
                validate: (v) => v >= 0 || 'Cannot be negative' })} />
          </Field>
          <Field label="Status" htmlFor="status" error={errors.status}>
            <select id="status" className="select select-bordered w-full" {...register('status')}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </Field>
          <Field label="Description" htmlFor="description" error={errors.description} className="sm:col-span-2">
            <textarea id="description" rows={2} className="textarea textarea-bordered w-full"
              {...register('description', { maxLength: { value: 500, message: 'Max 500 chars' } })} />
          </Field>

          <div className="modal-action sm:col-span-2">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={pending}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={pending}>
              {pending && <span className="loading loading-spinner loading-xs" />}
              {isEdit ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={() => !pending && onClose()} aria-hidden="true" />
    </div>
  );
}