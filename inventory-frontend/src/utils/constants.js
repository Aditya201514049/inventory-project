export const STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
};
export const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

export const PAYMENT_STATUS = {
  PAID: 'PAID',
  PARTIAL: 'PARTIAL',
  DUE: 'DUE',
};
export const PAYMENT_STATUS_OPTIONS = [
  { value: 'PAID', label: 'Paid' },
  { value: 'PARTIAL', label: 'Partial' },
  { value: 'DUE', label: 'Due' },
];

export const PAYMENT_METHOD = {
  CASH: 'CASH',
  CARD: 'CARD',
  BANK: 'BANK',
  MOBILE: 'MOBILE',
  OTHER: 'OTHER',
};
export const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'CARD', label: 'Card' },
  { value: 'BANK', label: 'Bank' },
  { value: 'MOBILE', label: 'Mobile' },
  { value: 'OTHER', label: 'Other' },
];

export const STOCK_MOVEMENT_TYPE = {
  PURCHASE_IN: 'PURCHASE_IN',
  SALE_OUT: 'SALE_OUT',
  ADJUSTMENT_IN: 'ADJUSTMENT_IN',
  ADJUSTMENT_OUT: 'ADJUSTMENT_OUT',
};
export const STOCK_MOVEMENT_TYPE_OPTIONS = [
  { value: 'PURCHASE_IN', label: 'Purchase In' },
  { value: 'SALE_OUT', label: 'Sale Out' },
  { value: 'ADJUSTMENT_IN', label: 'Adjustment In' },
  { value: 'ADJUSTMENT_OUT', label: 'Adjustment Out' },
];

export const REFERENCE_TYPE = {
  PURCHASE: 'PURCHASE',
  SALE: 'SALE',
  MANUAL_ADJUSTMENT: 'MANUAL_ADJUSTMENT',
};

export const EXPENSE_CATEGORY = {
  RENT: 'Rent',
  SALARY: 'Salary',
  TRANSPORT: 'Transport',
  ELECTRICITY: 'Electricity',
  PACKAGING: 'Packaging',
  OTHERS: 'Others',
};
export const EXPENSE_CATEGORY_OPTIONS = Object.values(EXPENSE_CATEGORY).map((v) => ({
  value: v,
  label: v,
}));