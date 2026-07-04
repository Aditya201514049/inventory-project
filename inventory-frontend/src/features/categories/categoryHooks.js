import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { categoryApi } from '../../api/endpoints.js';
import { queryKeys } from '../../utils/queryKeys.js';
import { notifyMutationError } from '../../utils/serverErrors.js';

export function useCategories(shopId, params) {
  return useQuery({
    queryKey: queryKeys.categories(shopId, params),
    queryFn: async () => (await categoryApi.listByShop(shopId, params)).data,
    enabled: !!shopId,
    staleTime: 30 * 1000,
  });
}

export function useCreateCategory(shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => categoryApi.create({ ...payload, shop: shopId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories', shopId] });
      toast.success('Category created');
    },
    onError: notifyMutationError,
  });
}

export function useUpdateCategory(shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => categoryApi.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories', shopId] });
      toast.success('Category updated');
    },
    onError: notifyMutationError,
  });
}

export function useDeactivateCategory(shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => categoryApi.deactivate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories', shopId] });
      toast.success('Category deactivated');
    },
    onError: notifyMutationError,
  });
}