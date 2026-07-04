import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { shopApi } from '../../api/endpoints.js';
import { queryKeys } from '../../utils/queryKeys.js';
import { invalidatePrefixes } from '../../utils/invalidation.js';
import { notifyMutationError } from '../../utils/serverErrors.js';
import { useShopStore } from '../../stores/shopStore.js';

export function useShops(params) {
  return useQuery({
    queryKey: queryKeys.shops(params),
    queryFn: async () => (await shopApi.list(params)).data,
    staleTime: 30 * 1000,
  });
}

export function useShop(id, enabled = true) {
  return useQuery({
    queryKey: queryKeys.shop(id),
    queryFn: async () => (await shopApi.get(id)).data,
    enabled: !!id && enabled,
    staleTime: 30 * 1000,
  });
}

export function useCreateShop() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => shopApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['shops'] });
      toast.success('Shop created');
    },
    onError: (e) => notifyMutationError(e),
  });
}

export function useUpdateShop() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => shopApi.update(id, payload),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: ['shops'] });
      qc.invalidateQueries({ queryKey: queryKeys.shop(id) });
      toast.success('Shop updated');
    },
    onError: (e) => notifyMutationError(e),
  });
}

export function useDeactivateShop() {
  const qc = useQueryClient();
  const activeShopId = useShopStore((s) => s.activeShopId);
  const setActiveShop = useShopStore((s) => s.setActiveShop);
  return useMutation({
    mutationFn: (id) => shopApi.deactivate(id),
    onSuccess: (data, id) => {
      qc.invalidateQueries({ queryKey: ['shops'] });
      qc.removeQueries({ queryKey: queryKeys.shop(id) });
      if (id === activeShopId) setActiveShop(null);
      // Active shop is gone; invalidate all shop-scoped caches.
      invalidatePrefixes(qc, [
        'categories', 'products', 'suppliers', 'customers',
        'purchases', 'sales', 'expenses', 'stock-movements', 'reports',
      ]);
      toast.success('Shop deactivated');
    },
    onError: (e) => notifyMutationError(e),
  });
}