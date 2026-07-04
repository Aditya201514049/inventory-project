import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { Boxes, Save } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { Field } from '../../components/forms/Field.jsx';
import { useProduct, useCreateProduct, useUpdateProduct } from './productHooks.js';
import { useCategories } from '../categories/categoryHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { ErrorState } from '../../components/ui/States.jsx';

const defaults = {
  name: '', sku: '', category: '', purchasePrice: '0', sellingPrice: '0',
  stockQuantity: '0', lowStockAlert: '5', description: '', status: 'ACTIVE',
};

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const activeShopId = useShopStore((s) => s.activeShopId);
  const navigate = useNavigate();

  const { data: product, isLoading, isError } = useProduct(id);
  const { data: categories = [] } = useCategories(activeShopId, { status: 'ACTIVE' });
  const create = useCreateProduct(activeShopId);
  const update = useUpdateProduct(activeShopId, id);

  const {
    register, handleSubmit, reset, setError,
    formState: { errors },
  } = useForm({ defaultValues: defaults });

  useEffect(() => {
    if (isEdit && product) {
      reset({
        name: product.name || '',
        sku: product.sku || '',
        category: product.category?._id || product.category || '',
        purchasePrice: String(product.purchasePrice ?? 0),
        sellingPrice: String(product.sellingPrice ?? 0),
        stockQuantity: String(product.stockQuantity ?? 0),
        lowStockAlert: String(product.lowStockAlert ?? 5),
        description: product.description || '',
        status: product.status || 'ACTIVE',
      });
    }
  }, [isEdit, product, reset]);

  if (!activeShopId) return <EmptyShopState />;
  if (isEdit && isLoading) return <Spinner label="Loading product…" />;
  if (isEdit && isError) return <ErrorState message="Product not found" />;

  const mutation = isEdit ? update : create;
  const pending = mutation.isPending;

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
      onSuccess: (res) => {
        const newId = res?.data?._id || id;
        navigate(newId ? `/app/products/${newId}` : '/app/products');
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
    <div>
      <PageHeader
        title={isEdit ? 'Edit product' : 'New product'}
        backTo="/app/products"
        subtitle="Product details"
      />
      <div className="card bg-base-100 border border-base-300 max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)} className="card-body grid grid-cols-1 sm:grid-cols-2 gap-4" noValidate>
          <div className="flex items-center gap-2 sm:col-span-2">
            <div className="grid place-content-center w-9 h-9 rounded-lg bg-primary/10 text-primary"><Boxes size={16} /></div>
            <h3 className="font-semibold">{isEdit ? product?.name : 'New product'}</h3>
          </div>
          <Field label="Name" htmlFor="name" required error={errors.name} className="sm:col-span-2">
            <input id="name" className="input input-bordered w-full" placeholder="Product name"
              {...register('name', { required: 'Product name is required',
                maxLength: { value: 150, message: 'Max 150 chars' } })} />
          </Field>
          <Field label="SKU" htmlFor="sku" error={errors.sku}>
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
              {...register('purchasePrice', { required: 'Required', valueAsNumber: false,
                validate: (v) => Number(v) >= 0 || 'Cannot be negative' })} />
          </Field>
          <Field label="Selling price" htmlFor="sellingPrice" required error={errors.sellingPrice}>
            <input id="sellingPrice" type="number" min="0" step="0.01" className="input input-bordered w-full"
              {...register('sellingPrice', { required: 'Required',
                validate: (v) => Number(v) >= 0 || 'Cannot be negative' })} />
          </Field>
          {!isEdit && (
            <Field label="Stock quantity" htmlFor="stockQuantity" required error={errors.stockQuantity}>
              <input id="stockQuantity" type="number" min="0" step="1" className="input input-bordered w-full"
                {...register('stockQuantity', { required: 'Required',
                  validate: (v) => Number(v) >= 0 || 'Cannot be negative' })} />
            </Field>
          )}
          <Field label="Low stock alert" htmlFor="lowStockAlert" error={errors.lowStockAlert}>
            <input id="lowStockAlert" type="number" min="0" step="1" className="input input-bordered w-full"
              {...register('lowStockAlert', { validate: (v) => Number(v) >= 0 || 'Cannot be negative' })} />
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
          <div className="modal-action sm:col-span-2 justify-end">
            <Link to="/app/products" className="btn btn-ghost">Cancel</Link>
            <button type="submit" className="btn btn-primary gap-2" disabled={pending}>
              {pending ? <span className="loading loading-spinner loading-xs" /> : <Save size={16} />}
              {isEdit ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}