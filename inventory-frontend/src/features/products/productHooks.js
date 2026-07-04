import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { productApi, stockMovementApi } from '../../api/endpoints.js';
import { queryKeys } from '../../utils/queryKeys.js';
import { invalidatePrefixes } from '../../utils/invalidation.js';
import { notifyMutationError } from '../../utils/serverErrors.js';

export function useProducts(shopId, params) {
  return useQuery({
    queryKey: queryKeys.products(shopId, params),
    queryFn: async () => {
      const r = await productApi.listByShop(shopId, params);
      return { items: r.data, meta: r.meta };
    },
    enabled: !!shopId,
    staleTime: 30 * 1000,
  });
}

export function useProduct(id) {
  return useQuery({
    queryKey: queryKeys.product(id),
    queryFn: async () => (await productApi.get(id)).data,
    enabled: !!id,
    staleTime: 30 * 1000,
  });
}

export function useLowStock(shopId) {
  return useQuery({
    queryKey: queryKeys.lowStock(shopId),
    queryFn: async () => (await productApi.lowStock(shopId)).data,
    enabled: !!shopId,
    staleTime: 30 * 1000,
  });
}

export function useCreateProduct(shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => productApi.create({ ...payload, shop: shopId }),
    onSuccess: () => {
      invalidatePrefixes(qc, ['products', 'reports', 'stock-movements']);
      toast.success('Product created');
    },
    onError: notifyMutationError,
  });
}

export function useUpdateProduct(_shopId, id) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => productApi.update(id, payload),
    onSuccess: () => {
      invalidatePrefixes(qc, ['products', 'reports', 'stock-movements']);
      qc.invalidateQueries({ queryKey: queryKeys.product(id) });
      toast.success('Product updated');
    },
    onError: notifyMutationError,
  });
}

export function useDeactivateProduct(_shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => productApi.deactivate(id),
    onSuccess: () => {
      invalidatePrefixes(qc, ['products', 'reports', 'stock-movements']);
      toast.success('Product deactivated');
    },
    onError: notifyMutationError,
  });
}

export function useStockAdjust(shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => stockMovementApi.adjust({ ...payload, shop: shopId }),
    onSuccess: () => {
      invalidatePrefixes(qc, ['products', 'reports', 'stock-movements']);
      toast.success('Stock adjusted');
    },
    onError: notifyMutationError,
  });
}