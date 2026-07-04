import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { Plus, Trash2, ShoppingCart, Save } from 'lucide-react';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { Field } from '../../components/forms/Field.jsx';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';
import { useCreatePurchase } from './purchaseHooks.js';
import { useSuppliers } from '../suppliers/supplierHooks.js';
import { useShops } from '../shops/shopHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import ProductSearchSelect from '../products/ProductSearchSelect.jsx';
import {
  PAYMENT_METHOD_OPTIONS,
} from '../../utils/constants.js';
import { formatMoney, toDateInput, toStartOfDay } from '../../utils/format.js';

const defaultItem = { product: null, quantity: 1, unitPrice: 0 };

export default function PurchaseFormPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const navigate = useNavigate();
  const create = useCreatePurchase(activeShopId);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      supplier: '',
      purchaseDate: toDateInput(new Date()),
      items: [defaultItem],
      paidAmount: 0,
      paymentMethod: 'CASH',
      note: '',
    },
  });

  const { fields, append, remove, update } = useFieldArray({ control, name: 'items' });

  const items = watch('items');
  const paidAmount = Number(watch('paidAmount')) || 0;
  const currency = useCurrency(activeShopId);

  const total = useMemo(() => items.reduce((sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0), 0), [items]);
  const due = useMemo(() => Math.max(0, total - paidAmount), [total, paidAmount]);

  function addItem() {
    append({ ...defaultItem });
  }
  function removeItem(i) {
    if (fields.length === 1) return;
    remove(i);
  }
  function onProductSelect(i, product) {
    if (!product) {
      update(i, { product: null, quantity: 1, unitPrice: 0 });
      return;
    }
    // Merge if duplicate
    const dupIndex = items.findIndex((it, idx) => idx !== i && it.product?._id === product._id);
    if (dupIndex !== -1) {
      const existing = items[dupIndex];
      update(dupIndex, {
        ...existing,
        quantity: (Number(existing.quantity) || 0) + (Number(items[i].quantity) || 1),
        unitPrice: Number(existing.unitPrice) || Number(product.purchasePrice) || 0,
      });
      update(i, { ...defaultItem });
      return;
    }
    update(i, {
      product,
      quantity: Number(items[i].quantity) || 1,
      unitPrice: Number(items[i].unitPrice) || Number(product.purchasePrice) || 0,
    });
  }

  const usedProductIds = items.map((it) => it.product?._id).filter(Boolean);

  function onSubmit(values) {
    if (!values.supplier) {
      setError('supplier', { type: 'client', message: 'Supplier is required' });
      return;
    }
    const cleanItems = values.items
      .filter((it) => it.product)
      .map((it) => ({
        product: it.product._id,
        quantity: Number(it.quantity),
        unitPrice: Number(it.unitPrice),
      }));
    if (cleanItems.length === 0) {
      setError('items', { type: 'client', message: 'At least one item is required' });
      return;
    }
    for (const it of cleanItems) {
      if (!(Number.isFinite(it.quantity) && it.quantity >= 1)) {
        setError('items', { type: 'client', message: 'Quantities must be at least 1' });
        return;
      }
      if (!(Number.isFinite(it.unitPrice) && it.unitPrice >= 0)) {
        setError('items', { type: 'client', message: 'Unit prices cannot be negative' });
        return;
      }
    }
    const payload = {
      shop: activeShopId,
      supplier: values.supplier,
      items: cleanItems,
      paidAmount: Number(values.paidAmount) || 0,
      paymentMethod: values.paymentMethod,
      note: values.note || undefined,
      purchaseDate: values.purchaseDate ? toStartOfDay(values.purchaseDate) : undefined,
    };
    create.mutate(payload, {
      onSuccess: (res) => {
        const id = res?.data?._id;
        if (id) navigate(`/app/purchases/${id}`);
        else navigate('/app/purchases');
      },
      onError: (err) => {
        if (err?.fieldErrors) {
          Object.entries(err.fieldErrors).forEach(([k, v]) => setError(k, { type: 'server', message: v }));
        }
      },
    });
  }

  if (!activeShopId) return <EmptyShopState />;

  return (
    <div>
      <PageHeader title="New purchase" backTo="/app/purchases" subtitle="Record goods received from a supplier" />
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-4" noValidate>
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="card bg-base-100 border border-base-300">
            <div className="card-body gap-4">
              <h3 className="font-semibold flex items-center gap-2"><ShoppingCart size={16} className="text-primary" /> Items</h3>
              <div className="space-y-3">
                {fields.map((field, i) => {
                  const it = items[i];
                  const subtotal = (Number(it?.quantity) || 0) * (Number(it?.unitPrice) || 0);
                  return (
                    <div key={field.id} className="grid grid-cols-12 gap-2 items-end p-2 rounded-lg border border-base-200 bg-base-100">
                      <div className="col-span-12 sm:col-span-6">
                        <label className="label-text text-xs">Product</label>
                        <ProductSearchSelect
                          shopId={activeShopId}
                          value={it?.product || null}
                          onChange={(p) => onProductSelect(i, p)}
                          excludeIds={usedProductIds.filter((id) => id !== it?.product?._id)}
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-2">
                        <label className="label-text text-xs">Qty</label>
                        <input type="number" min="1" step="1" className="input input-bordered input-sm w-full"
                          {...register(`items.${i}.quantity`, { valueAsNumber: true,
                            validate: (v) => (Number.isFinite(v) && v >= 1) || 'Min 1' })} />
                      </div>
                      <div className="col-span-5 sm:col-span-2">
                        <label className="label-text text-xs">Unit price</label>
                        <input type="number" min="0" step="0.01" className="input input-bordered input-sm w-full"
                          {...register(`items.${i}.unitPrice`, { valueAsNumber: true,
                            validate: (v) => (Number.isFinite(Number(v)) && Number(v) >= 0) || 'Invalid' })} />
                      </div>
                      <div className="col-span-3 sm:col-span-2 flex items-end justify-end gap-2">
                        <div className="text-right text-sm font-medium w-16">{formatMoney(subtotal, currency)}</div>
                        <button type="button" className="btn btn-ghost btn-xs btn-square text-error"
                          onClick={() => removeItem(i)} disabled={fields.length === 1} title="Remove">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              {errors.items && <p className="text-xs text-error">{errors.items.message}</p>}
              <button type="button" className="btn btn-ghost btn-sm gap-2 self-start" onClick={addItem}>
                <Plus size={14} /> Add item
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card bg-base-100 border border-base-300">
            <div className="card-body gap-4">
              <h3 className="font-semibold">Details</h3>
              <SupplierSelect activeShopId={activeShopId} control={control} error={errors.supplier} />
              <Field label="Purchase date" htmlFor="purchaseDate" error={errors.purchaseDate}>
                <input id="purchaseDate" type="date" className="input input-bordered w-full"
                  {...register('purchaseDate')} />
              </Field>
              <Field label="Paid amount" htmlFor="paidAmount" error={errors.paidAmount}>
                <input id="paidAmount" type="number" min="0" step="0.01" className="input input-bordered w-full"
                  {...register('paidAmount', { valueAsNumber: true,
                    validate: (v) => Number(v) >= 0 || 'Cannot be negative' })} />
              </Field>
              <Field label="Payment method" htmlFor="paymentMethod" error={errors.paymentMethod}>
                <select id="paymentMethod" className="select select-bordered w-full" {...register('paymentMethod')}>
                  {PAYMENT_METHOD_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </Field>
              <Field label="Note" htmlFor="note" error={errors.note}>
                <textarea id="note" rows={2} className="textarea textarea-bordered w-full"
                  {...register('note', { maxLength: { value: 500, message: 'Max 500 chars' } })} />
              </Field>
            </div>
          </div>

          <div className="card bg-base-100 border border-base-300">
            <div className="card-body gap-2">
              <Summary label="Items total" value={formatMoney(total, currency)} />
              <Summary label="Paid" value={formatMoney(paidAmount, currency)} />
              <div className="divider my-1" />
              <Summary label="Due amount" value={formatMoney(due, currency)} strong />
              <p className="text-xs text-base-content/50">
                {paidAmount <= 0 ? 'Status: DUE' : paidAmount >= total ? 'Status: PAID' : 'Status: PARTIAL'}
              </p>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/app/purchases')} disabled={create.isPending}>Cancel</button>
            <button type="submit" className="btn btn-primary gap-2" disabled={create.isPending}>
              {create.isPending ? <span className="loading loading-spinner loading-xs" /> : <Save size={16} />}
              Save purchase
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function Summary({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-base-content/60">{label}</span>
      <span className={strong ? 'text-lg font-semibold' : 'font-medium'}>{value}</span>
    </div>
  );
}

// Simple supplier select. For large datasets could be a searchable select like products.
function SupplierSelect({ activeShopId, control, error }) {
  const { data: suppliers = [] } = useSuppliers(activeShopId, { status: 'ACTIVE' });
  return (
    <Field label="Supplier" htmlFor="supplier" required error={error}>
      <Controller control={control} name="supplier" rules={{ required: 'Supplier is required' }}
        render={({ field }) => (
          <select id="supplier" className="select select-bordered w-full" value={field.value || ''} onChange={field.onChange}>
            <option value="">Select supplier</option>
            {suppliers.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        )} />
    </Field>
  );
}

function useCurrency(shopId) {
  const { data: shops = [] } = useShops();
  return shops.find((s) => s._id === shopId)?.currency || 'USD';
}