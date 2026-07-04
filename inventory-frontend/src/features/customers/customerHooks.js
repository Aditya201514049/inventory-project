import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { customerApi } from '../../api/endpoints.js';
import { queryKeys } from '../../utils/queryKeys.js';
import { notifyMutationError } from '../../utils/serverErrors.js';

export function useCustomers(shopId, params) {
  return useQuery({
    queryKey: queryKeys.customers(shopId, params),
    queryFn: async () => (await customerApi.listByShop(shopId, params)).data,
    enabled: !!shopId,
    staleTime: 30 * 1000,
  });
}

const SCOPE = (shopId) => ['customers', shopId];

export function useCreateCustomer(shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => customerApi.create({ ...payload, shop: shopId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: SCOPE(shopId) }); toast.success('Customer created'); },
    onError: notifyMutationError,
  });
}
export function useUpdateCustomer(shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => customerApi.update(id, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: SCOPE(shopId) }); toast.success('Customer updated'); },
    onError: notifyMutationError,
  });
}
export function useDeactivateCustomer(shopId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => customerApi.deactivate(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: SCOPE(shopId) }); toast.success('Customer deactivated'); },
    onError: notifyMutationError,
  });
}