import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Users } from 'lucide-react';
import { Field } from '../forms/Field.jsx';

const defaults = {
  name: '',
  phone: '',
  email: '',
  address: '',
  status: 'ACTIVE',
};

// Reusable form dialog for parties (suppliers / customers).
// onSubmit(payload) returns a Promise. On success the parent closes the dialog.
// On rejection, the parent should call setError on the form (passed via onError).
export default function PartyFormDialog({
  open,
  onClose,
  party,
  entityLabel = 'Party',
  onSubmit,
  pending,
}) {
  const isEdit = !!party;
  const {
    register,
    handleSubmit: rhSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ defaultValues: defaults });

  useEffect(() => {
    if (open) reset(party ? { ...defaults, ...party } : defaults);
  }, [open, party, reset]);

  if (!open) return null;

  async function doSubmit(values) {
    const payload = {
      name: values.name,
      phone: values.phone || undefined,
      email: values.email || undefined,
      address: values.address || undefined,
      status: values.status,
    };
    try {
      await onSubmit(payload, { setError, isEdit });
      reset(defaults);
    } catch {
      // error already handled by parent via setError
    }
  }

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true"
      onKeyDown={(e) => e.key === 'Escape' && !pending && onClose()}>
      <div className="modal-box max-w-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="grid place-content-center w-10 h-10 rounded-xl bg-primary/10 text-primary">
            <Users size={18} />
          </div>
          <h3 className="font-semibold text-base">
            {isEdit ? `Edit ${entityLabel.toLowerCase()}` : `New ${entityLabel.toLowerCase()}`}
          </h3>
        </div>
        <form onSubmit={rhSubmit(doSubmit)} className="flex flex-col gap-4" noValidate>
          <Field label="Name" htmlFor="name" required error={errors.name}>
            <input id="name" className="input input-bordered w-full" placeholder="Full name"
              {...register('name', { required: `${entityLabel} name is required`,
                maxLength: { value: 120, message: 'Max 120 chars' } })} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Phone" htmlFor="phone" error={errors.phone}>
              <input id="phone" className="input input-bordered w-full" placeholder="+1 555 000 0000"
                {...register('phone', { maxLength: { value: 30, message: 'Max 30 chars' } })} />
            </Field>
            <Field label="Email" htmlFor="email" error={errors.email}>
              <input id="email" type="email" className="input input-bordered w-full" placeholder="name@example.com"
                {...register('email', { pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })} />
            </Field>
          </div>
          <Field label="Address" htmlFor="address" error={errors.address}>
            <textarea id="address" rows={2} className="textarea textarea-bordered w-full"
              {...register('address', { maxLength: { value: 250, message: 'Max 250 chars' } })} />
          </Field>
          <Field label="Status" htmlFor="status" error={errors.status}>
            <select id="status" className="select select-bordered w-full" {...register('status')}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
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