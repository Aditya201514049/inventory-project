export default function StatusBadge({ status }) {
  const map = {
    ACTIVE: 'badge-success',
    INACTIVE: 'badge-ghost',
    PAID: 'badge-success',
    PARTIAL: 'badge-warning',
    DUE: 'badge-error',
    PURCHASE_IN: 'badge-success',
    SALE_OUT: 'badge-error',
    ADJUSTMENT_IN: 'badge-info',
    ADJUSTMENT_OUT: 'badge-warning',
  };
  const cls = map[status] || 'badge-ghost';
  return (
    <span className={`badge badge-sm ${cls} badge-soft border-0 font-medium`}>
      {status}
    </span>
  );
}