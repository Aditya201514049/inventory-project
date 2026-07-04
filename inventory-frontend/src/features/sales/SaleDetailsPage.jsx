import { useParams, Link } from 'react-router-dom';
import { Printer, ArrowLeft } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { ErrorState } from '../../components/ui/States.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { useSale } from './saleHooks.js';
import { useShops } from '../shops/shopHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import { formatMoney, formatDate, formatDateTime } from '../../utils/format.js';
import { PAYMENT_METHOD_OPTIONS } from '../../utils/constants.js';

const methodLabel = (m) => PAYMENT_METHOD_OPTIONS.find((o) => o.value === m)?.label || m || '—';

export default function SaleDetailsPage() {
  const { id } = useParams();
  const { data: sale, isLoading, isError, refetch } = useSale(id);
  const activeShopId = useShopStore((s) => s.activeShopId);
  const { data: shops = [] } = useShops();
  const shop = shops.find((s) => s._id === (sale?.shop || activeShopId));
  const currency = shop?.currency || 'USD';

  if (isLoading) return <Spinner label="Loading invoice…" />;
  if (isError) return <ErrorState message="Sale not found" onRetry={refetch} />;

  const customerName = sale.customer ? sale.customer.name : 'Walk-in customer';

  return (
    <div>
      <div className="no-print">
        <PageHeader
          title={sale.invoiceNo}
          backTo="/app/sales"
          subtitle={`${customerName} · ${formatDate(sale.saleDate)}`}
          actions={
            <>
              <Link to="/app/sales" className="btn btn-ghost btn-sm gap-1"><ArrowLeft size={14} /> Back</Link>
              <button className="btn btn-primary btn-sm gap-1" onClick={() => window.print()}><Printer size={14} /> Print invoice</button>
            </>
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
          <Stat label="Total" value={formatMoney(sale.totalAmount, currency)} />
          <Stat label="Paid" value={formatMoney(sale.paidAmount, currency)} />
          <Stat label="Due" value={formatMoney(sale.dueAmount, currency)} />
          <Stat label="Status" value={<StatusBadge status={sale.paymentStatus} />} />
        </div>
      </div>

      <div id="print-area" className="card bg-base-100 border border-base-300">
        <div className="card-body">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <div className="text-xs uppercase text-base-content/50">Invoice</div>
              <h3 className="text-lg font-semibold">{sale.invoiceNo}</h3>
              <div className="text-sm text-base-content/60">{formatDateTime(sale.createdAt)}</div>
            </div>
            <div className="text-sm text-right">
              {shop && (
                <div>
                  <div className="font-semibold">{shop.name}</div>
                  {shop.phone && <div>{shop.phone}</div>}
                  {shop.address && <div>{shop.address}</div>}
                  {shop.currency && <div className="text-base-content/50">Currency: {shop.currency}</div>}
                </div>
              )}
            </div>
          </div>
          <div className="divider my-2" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <Info label="Sale date" value={formatDate(sale.saleDate)} />
            <Info label="Customer" value={customerName} />
            <Info label="Payment method" value={methodLabel(sale.paymentMethod)} />
            {sale.customer?.phone && <Info label="Customer phone" value={sale.customer.phone} />}
          </div>

          <div className="overflow-x-auto mt-4">
            <table className="table table-sm">
              <thead>
                <tr className="text-xs text-base-content/60">
                  <th>Product</th>
                  <th className="hidden sm:table-cell">SKU</th>
                  <th className="text-right">Qty</th>
                  <th className="text-right">Unit price</th>
                  <th className="text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {sale.items.map((it, i) => (
                  <tr key={i}>
                    <td className="font-medium">{it.product?.name || '—'}</td>
                    <td className="hidden sm:table-cell text-base-content/60">{it.product?.sku || '—'}</td>
                    <td className="text-right">{it.quantity}</td>
                    <td className="text-right">{formatMoney(it.unitPrice, currency)}</td>
                    <td className="text-right">{formatMoney(it.subtotal, currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divider my-2" />
          <div className="flex flex-col sm:items-end sm:max-w-xs sm:ml-auto gap-2 text-sm w-full">
            <Row label="Subtotal" value={formatMoney(sale.subtotal, currency)} />
            <Row label="Discount" value={formatMoney(sale.discount, currency)} />
            <Row label="Total" value={formatMoney(sale.totalAmount, currency)} />
            <Row label="Paid amount" value={formatMoney(sale.paidAmount, currency)} />
            <Row label="Due amount" value={formatMoney(sale.dueAmount, currency)} strong />
            <div>Status: <StatusBadge status={sale.paymentStatus} /></div>
            <div>Payment method: {methodLabel(sale.paymentMethod)}</div>
          </div>

          {sale.note && (
            <div className="mt-3">
              <div className="text-xs uppercase text-base-content/50">Note</div>
              <p className="text-sm whitespace-pre-wrap">{sale.note}</p>
            </div>
          )}

          <div className="hidden print:block mt-8 text-xs text-base-content/50 text-center">
            Thank you for your business. Printed on {formatDate(new Date())}.
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="card bg-base-100 border border-base-300">
      <div className="card-body p-3">
        <div className="text-xs text-base-content/60">{label}</div>
        <div className="font-semibold">{value}</div>
      </div>
    </div>
  );
}
function Info({ label, value }) {
  return (
    <div>
      <div className="text-xs uppercase text-base-content/50">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}
function Row({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-base-content/60">{label}</span>
      <span className={strong ? 'text-lg font-semibold' : 'font-medium'}>{value}</span>
    </div>
  );
}