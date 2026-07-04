import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { ErrorState } from '../../components/ui/States.jsx';
import ExpenseFormDialog from './ExpenseFormDialog.jsx';
import { useExpense } from './expenseHooks.js';
import { useShopStore } from '../../stores/shopStore.js';
import { EmptyShopState } from '../../components/common/EmptyShopState.jsx';

export default function ExpenseFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const activeShopId = useShopStore((s) => s.activeShopId);
  const { data: expense, isLoading, isError } = useExpense(id);

  // Auto-close (navigate back) once the user closes the dialog handled below.
  const [open] = useState(true);

  useEffect(() => {
    if (!open) navigate('/app/expenses', { replace: true });
  }, [open, navigate]);

  if (!activeShopId) return <EmptyShopState />;
  if (isLoading) return <Spinner label="Loading expense…" />;
  if (isError) return <ErrorState message="Expense not found" />;

  return (
    <>
      <PageHeader title={expense?.title || 'Edit expense'} backTo="/app/expenses" />
      <ExpenseFormDialog
        shopId={activeShopId}
        open={open}
        expense={expense}
        onClose={() => navigate('/app/expenses', { replace: true })}
      />
    </>
  );
}