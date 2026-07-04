import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { expenseApi } from '../../api/endpoints.js';
import { queryKeys } from '../../utils/queryKeys.js';
import { invalidatePrefixes } from '../../utils/invalidation.js';
import { notifyMutationError } from '../../utils/serverErrors.js';

export function useExpenses(shopId, params) {
  return useQuery({
    queryKey: queryKeys.expenses(shopId, params),
    queryFn: async () => {
      const r = await expenseApi.listByShop(shopId, params);
      return { items: r.data, meta: r.meta };
    },
    enabled: !!shopId,
    staleTime: 30 * 1000,
  });
}

export function useExpense(id) {
  return useQuery({
    queryKey: queryKeys.expense(id),
    queryFn: async () => (await expenseApi.get(id)).data,
    enabled: !!id,
    staleTime: 30 * 1000,
  });
}

export function useCreateExpense(_shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => expenseApi.create({ ...payload, shop: _shopId }),
    onSuccess: () => {
      invalidatePrefixes(qc, ['expenses', 'reports']);
      toast.success('Expense created');
    },
    onError: notifyMutationError,
  });
}

export function useUpdateExpense(_shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => expenseApi.update(id, payload),
    onSuccess: () => {
      invalidatePrefixes(qc, ['expenses', 'reports']);
      toast.success('Expense updated');
    },
    onError: notifyMutationError,
  });
}

export function useDeleteExpense(_shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => expenseApi.delete(id),
    onSuccess: () => {
      invalidatePrefixes(qc, ['expenses', 'reports']);
      toast.success('Expense deleted');
    },
    onError: notifyMutationError,
  });
}