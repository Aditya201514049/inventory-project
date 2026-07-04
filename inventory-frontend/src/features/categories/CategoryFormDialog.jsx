import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Tags } from 'lucide-react';
import { Field } from '../../components/forms/Field.jsx';
import { useCreateCategory, useUpdateCategory } from './categoryHooks.js';

const defaults = { name: '', description: '', status: 'ACTIVE' };

export default function CategoryFormDialog({ shopId, open, onClose, category }) {
  const isEdit = !!category;
  const create = useCreateCategory(shopId);
  const update = useUpdateCategory(shopId);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ defaultValues: defaults });

  useEffect(() => {
    if (open) reset(category ? { ...defaults, ...category } : defaults);
  }, [open, category, reset]);

  const mutation = isEdit ? update : create;
  const pending = mutation.isPending;
  if (!open) return null;

  function onSubmit(values) {
    const payload = {
      name: values.name,
      description: values.description || undefined,
    };
    if (isEdit) payload.status = values.status;
    mutation.mutate(isEdit ? { id: category._id, payload } : payload, {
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
      <div className="modal-box max-w-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="grid place-content-center w-10 h-10 rounded-xl bg-primary/10 text-primary">
            <Tags size={18} />
          </div>
          <h3 className="font-semibold text-base">
            {isEdit ? 'Edit category' : 'New category'}
          </h3>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <Field label="Name" htmlFor="name" required error={errors.name}>
            <input
              id="name"
              className="input input-bordered w-full"
              placeholder="e.g. Beverages"
              {...register('name', {
                required: 'Category name is required',
                maxLength: { value: 100, message: 'Max 100 characters' },
              })}
            />
          </Field>
          <Field label="Description" htmlFor="description" error={errors.description}>
            <textarea
              id="description"
              rows={3}
              className="textarea textarea-bordered w-full"
              placeholder="Optional"
              {...register('description', { maxLength: { value: 300, message: 'Max 300 characters' } })}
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