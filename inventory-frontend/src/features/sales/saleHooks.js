import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { saleApi } from '../../api/endpoints.js';
import { queryKeys } from '../../utils/queryKeys.js';
import { invalidatePrefixes } from '../../utils/invalidation.js';
import { notifyMutationError } from '../../utils/serverErrors.js';

export function useSales(shopId, params) {
  return useQuery({
    queryKey: queryKeys.sales(shopId, params),
    queryFn: async () => {
      const r = await saleApi.listByShop(shopId, params);
      return { items: r.data, meta: r.meta };
    },
    enabled: !!shopId,
    staleTime: 30 * 1000,
  });
}

export function useSale(id, enabled = true) {
  return useQuery({
    queryKey: queryKeys.sale(id),
    queryFn: async () => (await saleApi.get(id)).data,
    enabled: !!id && enabled,
    staleTime: 30 * 1000,
  });
}

export function useCreateSale(shopId) {
  const qc = useQueryClient();
  void shopId;
  return useMutation({
    mutationFn: (payload) => saleApi.create(payload),
    onSuccess: () => {
      invalidatePrefixes(qc, ['sales', 'products', 'stock-movements', 'reports']);
      toast.success('Sale recorded');
    },
    onError: notifyMutationError,
  });
}