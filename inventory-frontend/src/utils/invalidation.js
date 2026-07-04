const LABELS = {
  categories: 'Categories',
  products: 'Products',
  suppliers: 'Suppliers',
  customers: 'Customers',
  purchases: 'Purchases',
  sales: 'Sales',
  expenses: 'Expenses',
  'stock-movements': 'Stock Movements',
  reports: 'Reports',
  shops: 'Shops',
};
export const featureLabels = LABELS;

// Invalidate one or more shop-scoped query prefixes after a mutation.
export function invalidatePrefixes(queryClient, prefixes) {
  prefixes.forEach((p) =>
    queryClient.invalidateQueries({
      predicate: (q) => q.queryKey && q.queryKey[0] === p,
    })
  );
}