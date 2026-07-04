import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { Plus, Trash2, Receipt, Save } from 'lucide-react';

import PageHeader from '../../components/ui/PageHeader.jsx';
import { Field } from '../../components/forms/Field.jsx';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';
import { useCreateSale } from './saleHooks.js';
import { useCustomers } from '../customers/customerHooks.js';
import { useShops } from '../shops/shopHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import ProductSearchSelect from '../products/ProductSearchSelect.jsx';
import { PAYMENT_METHOD_OPTIONS } from '../../utils/constants.js';
import { formatMoney, toDateInput, toStartOfDay } from '../../utils/format.js';

const defaultItem = { product: null, quantity: 1, unitPrice: 0 };

export default function SaleFormPage() {
  const activeShopId = useShopStore((s) => s.activeShopId);
  const navigate = useNavigate();
  const create = useCreateSale(activeShopId);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      customer: '',
      saleDate: toDateInput(new Date()),
      items: [defaultItem],
      discount: 0,
      paidAmount: 0,
      paymentMethod: 'CASH',
      note: '',
    },
  });

  const { fields, append, remove, update } = useFieldArray({ control, name: 'items' });
  const items = watch('items');
  const discount = Number(watch('discount')) || 0;
  const paidAmount = Number(watch('paidAmount')) || 0;
  const currency = useCurrency(activeShopId);

  const subtotal = useMemo(
    () => items.reduce((sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0), 0),
    [items]
  );
  const total = Math.max(0, subtotal - Math.max(0, discount));
  const due = Math.max(0, total - paidAmount);

  function addItem() { append({ ...defaultItem }); }
  function removeItem(i) { if (fields.length === 1) return; remove(i); }

  function onProductSelect(i, product) {
    if (!product) {
      update(i, { product: null, quantity: 1, unitPrice: 0 });
      return;
    }
    const dupIndex = items.findIndex((it, idx) => idx !== i && it.product?._id === product._id);
    if (dupIndex !== -1) {
      const existing = items[dupIndex];
      update(dupIndex, {
        ...existing,
        quantity: (Number(existing.quantity) || 0) + (Number(items[i].quantity) || 1),
        unitPrice: Number(existing.unitPrice) || Number(product.sellingPrice) || 0,
      });
      update(i, { ...defaultItem });
      return;
    }
    update(i, {
      product,
      quantity: Number(items[i].quantity) || 1,
      unitPrice: Number(items[i].unitPrice) || Number(product.sellingPrice) || 0,
    });
  }

  const usedProductIds = items.map((it) => it.product?._id).filter(Boolean);

  function onSubmit(values) {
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
      // Prevent obviously excessive quantities based on current stock
      const prod = values.items.find((x) => x.product?._id === it.product)?.product;
      if (prod && Number(it.quantity) > Number(prod.stockQuantity)) {
        setError(
          'items',
          { type: 'client', message: `Quantity for "${prod.name}" exceeds available stock (${prod.stockQuantity})` }
        );
        return;
      }
    }
    if (Number(values.discount) < 0) { setError('discount', { type: 'client', message: 'Discount cannot be negative' }); return; }
    if (Number(values.paidAmount) < 0) { setError('paidAmount', { type: 'client', message: 'Paid amount cannot be negative' }); return; }

    const payload = {
      shop: activeShopId,
      customer: values.customer || undefined,
      items: cleanItems,
      discount: Number(values.discount) || 0,
      paidAmount: Number(values.paidAmount) || 0,
      paymentMethod: values.paymentMethod,
      note: values.note || undefined,
      saleDate: values.saleDate ? toStartOfDay(values.saleDate) : undefined,
    };
    create.mutate(payload, {
      onSuccess: (res) => {
        const id = res?.data?._id;
        if (id) navigate(`/app/sales/${id}`);
        else navigate('/app/sales');
      },
      onError: (err) => {
        if (err?.fieldErrors) {
          Object.entries(err.fieldErrors).forEach(([k, v]) => setError(k, { type: 'server', message: v }));
        }
      },
    });
  }

  if (!activeShopId) return <EmptyShopState />;

  const paymentStatus = paidAmount <= 0 ? 'DUE' : paidAmount >= total ? 'PAID' : 'PARTIAL';

  return (
    <div>
      <PageHeader title="New sale" backTo="/app/sales" subtitle="Create an invoice and reduce stock" />
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-4" noValidate>
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="card bg-base-100 border border-base-300">
            <div className="card-body gap-4">
              <h3 className="font-semibold flex items-center gap-2"><Receipt size={16} className="text-primary" /> Items</h3>
              <div className="space-y-3">
                {fields.map((field, i) => {
                  const it = items[i];
                  const lineSubtotal = (Number(it?.quantity) || 0) * (Number(it?.unitPrice) || 0);
                  const available = it?.product?.stockQuantity;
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
                        {available !== undefined && (
                          <div className="text-xs text-base-content/50 mt-1">Available: {available}</div>
                        )}
                      </div>
                      <div className="col-span-4 sm:col-span-2">
                        <label className="label-text text-xs">Qty</label>
                        <input type="number" min="1" step="1" max={available || undefined}
                          className="input input-bordered input-sm w-full"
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
                        <div className="text-right text-sm font-medium w-16">{formatMoney(lineSubtotal, currency)}</div>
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
              <CustomerSelect activeShopId={activeShopId} control={control} error={errors.customer} />
              <Field label="Sale date" htmlFor="saleDate" error={errors.saleDate}>
                <input id="saleDate" type="date" className="input input-bordered w-full" {...register('saleDate')} />
              </Field>
              <Field label="Discount" htmlFor="discount" error={errors.discount}>
                <input id="discount" type="number" min="0" step="0.01" className="input input-bordered w-full"
                  {...register('discount', { valueAsNumber: true,
                    validate: (v) => Number(v) >= 0 || 'Cannot be negative' })} />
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
              <Summary label="Subtotal" value={formatMoney(subtotal, currency)} />
              <Summary label="Discount" value={formatMoney(discount, currency)} />
              <Summary label="Total" value={formatMoney(total, currency)} />
              <Summary label="Paid" value={formatMoney(paidAmount, currency)} />
              <div className="divider my-1" />
              <Summary label="Due amount" value={formatMoney(due, currency)} strong />
              <p className="text-xs text-base-content/50">Status: {paymentStatus}</p>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/app/sales')} disabled={create.isPending}>Cancel</button>
            <button type="submit" className="btn btn-primary gap-2" disabled={create.isPending}>
              {create.isPending ? <span className="loading loading-spinner loading-xs" /> : <Save size={16} />}
              Save sale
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

function CustomerSelect({ activeShopId, control, error }) {
  const { data: customers = [] } = useCustomers(activeShopId, { status: 'ACTIVE' });
  return (
    <Field label="Customer" htmlFor="customer" error={error} hint="Optional — leave blank for walk-in">
      <Controller control={control} name="customer"
        render={({ field }) => (
          <select id="customer" className="select select-bordered w-full" value={field.value || ''} onChange={field.onChange}>
            <option value="">Walk-in customer</option>
            {customers.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        )} />
    </Field>
  );
}

function useCurrency(shopId) {
  const { data: shops = [] } = useShops();
  return shops.find((s) => s._id === shopId)?.currency || 'USD';
}