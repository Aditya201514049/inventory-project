import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { purchaseApi } from '../../api/endpoints.js';
import { queryKeys } from '../../utils/queryKeys.js';
import { invalidatePrefixes } from '../../utils/invalidation.js';
import { notifyMutationError } from '../../utils/serverErrors.js';

export function usePurchases(shopId, params) {
  return useQuery({
    queryKey: queryKeys.purchases(shopId, params),
    queryFn: async () => {
      const r = await purchaseApi.listByShop(shopId, params);
      return { items: r.data, meta: r.meta };
    },
    enabled: !!shopId,
    staleTime: 30 * 1000,
  });
}

export function usePurchase(id, enabled = true) {
  return useQuery({
    queryKey: queryKeys.purchase(id),
    queryFn: async () => (await purchaseApi.get(id)).data,
    enabled: !!id && enabled,
    staleTime: 30 * 1000,
  });
}

export function useCreatePurchase(shopId) {
  const qc = useQueryClient();
  void shopId;
  return useMutation({
    mutationFn: (payload) => purchaseApi.create(payload),
    onSuccess: () => {
      invalidatePrefixes(qc, ['purchases', 'products', 'stock-movements', 'reports']);
      toast.success('Purchase recorded');
    },
    onError: notifyMutationError,
  });
}