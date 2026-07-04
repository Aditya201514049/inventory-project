import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { supplierApi } from '../../api/endpoints.js';
import { queryKeys } from '../../utils/queryKeys.js';
import { notifyMutationError } from '../../utils/serverErrors.js';

export function useSuppliers(shopId, params) {
  return useQuery({
    queryKey: queryKeys.suppliers(shopId, params),
    queryFn: async () => (await supplierApi.listByShop(shopId, params)).data,
    enabled: !!shopId,
    staleTime: 30 * 1000,
  });
}

const SCOPE = (shopId) => ['suppliers', shopId];

export function useCreateSupplier(shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => supplierApi.create({ ...payload, shop: shopId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: SCOPE(shopId) }); toast.success('Supplier created'); },
    onError: notifyMutationError,
  });
}
export function useUpdateSupplier(shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => supplierApi.update(id, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: SCOPE(shopId) }); toast.success('Supplier updated'); },
    onError: notifyMutationError,
  });
}
export function useDeactivateSupplier(shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => supplierApi.deactivate(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: SCOPE(shopId) }); toast.success('Supplier deactivated'); },
    onError: notifyMutationError,
  });
}