/* eslint-disable react-refresh/only-export-components */
import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

import { useAuthStore } from '../stores/authStore.js';
import { authApi } from '../api/endpoints.js';
import { queryKeys } from '../utils/queryKeys.js';
import { setUnauthorizedHandler } from '../api/axiosInstance.js';

import AppLayout from '../layouts/AppLayout.jsx';
import AuthLayout from '../layouts/AuthLayout.jsx';

import LoginPage from '../pages/LoginPage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

import DashboardPage from '../features/dashboard/DashboardPage.jsx';
import ShopsPage from '../features/shops/ShopsPage.jsx';
import ShopSettingsPage from '../features/shops/ShopSettingsPage.jsx';

import CategoriesPage from '../features/categories/CategoriesPage.jsx';
import ProductsPage from '../features/products/ProductsPage.jsx';
import LowStockPage from '../features/products/LowStockPage.jsx';
import ProductDetailsPage from '../features/products/ProductDetailsPage.jsx';
import ProductFormPage from '../features/products/ProductFormPage.jsx';

import SuppliersPage from '../features/suppliers/SuppliersPage.jsx';
import CustomersPage from '../features/customers/CustomersPage.jsx';

import PurchasesPage from '../features/purchases/PurchasesPage.jsx';
import PurchaseFormPage from '../features/purchases/PurchaseFormPage.jsx';
import PurchaseDetailsPage from '../features/purchases/PurchaseDetailsPage.jsx';

import SalesPage from '../features/sales/SalesPage.jsx';
import SaleFormPage from '../features/sales/SaleFormPage.jsx';
import SaleDetailsPage from '../features/sales/SaleDetailsPage.jsx';

import ExpensesPage from '../features/expenses/ExpensesPage.jsx';
import ExpenseFormPage from '../features/expenses/ExpenseFormPage.jsx';

import StockMovementsPage from '../features/stock/StockMovementsPage.jsx';
import ReportsPage from '../features/reports/ReportsPage.jsx';

function RequireAuth({ children }) {
  const token = useAuthStore((s) => s.token);
  const location = useLocation();
  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}

function PublicOnly({ children }) {
  const token = useAuthStore((s) => s.token);
  if (token) return <Navigate to="/app/dashboard" replace />;
  return children;
}

function BootstrapBridge({ children }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const setSession = useAuthStore((s) => s.setSession);
  const clear = useAuthStore((s) => s.clear);

  const { data, isSuccess, isError } = useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => (await authApi.me()).data,
    enabled: !!token,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  useEffect(() => {
    if (isSuccess && data) setSession(token, data);
  }, [isSuccess, data, setSession, token]);

  useEffect(() => {
    if (isError && token) {
      clear();
      queryClient.removeQueries({ queryKey: ['auth'] });
    }
  }, [isError, token, clear, queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clear();
      queryClient.clear();
      navigate('/login', { replace: true });
    });
  }, [clear, navigate, queryClient]);

  return children;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <BootstrapBridge>
        <Navigate to="/app/dashboard" replace />
      </BootstrapBridge>
    ),
  },
  {
    element: (
      <BootstrapBridge>
        <PublicOnly>
          <AuthLayout />
        </PublicOnly>
      </BootstrapBridge>
    ),
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  {
    element: (
      <BootstrapBridge>
        <RequireAuth>
          <AppLayout />
        </RequireAuth>
      </BootstrapBridge>
    ),
    children: [
      { path: '/app', element: <Navigate to="/app/dashboard" replace /> },
      { path: '/app/shops', element: <ShopsPage /> },
      { path: '/app/settings/shop', element: <ShopSettingsPage /> },
      { path: '/app/dashboard', element: <DashboardPage /> },
      { path: '/app/categories', element: <CategoriesPage /> },
      { path: '/app/products', element: <ProductsPage /> },
      { path: '/app/products/new', element: <ProductFormPage /> },
      { path: '/app/products/:id/edit', element: <ProductFormPage /> },
      { path: '/app/products/:id', element: <ProductDetailsPage /> },
      { path: '/app/products/low-stock', element: <LowStockPage /> },
      { path: '/app/suppliers', element: <SuppliersPage /> },
      { path: '/app/customers', element: <CustomersPage /> },
      { path: '/app/purchases', element: <PurchasesPage /> },
      { path: '/app/purchases/new', element: <PurchaseFormPage /> },
      { path: '/app/purchases/:id', element: <PurchaseDetailsPage /> },
      { path: '/app/sales', element: <SalesPage /> },
      { path: '/app/sales/new', element: <SaleFormPage /> },
      { path: '/app/sales/:id', element: <SaleDetailsPage /> },
      { path: '/app/expenses', element: <ExpensesPage /> },
      { path: '/app/expenses/new', element: <ExpenseFormPage /> },
      { path: '/app/expenses/:id/edit', element: <ExpenseFormPage /> },
      { path: '/app/stock-movements', element: <StockMovementsPage /> },
      { path: '/app/reports', element: <ReportsPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);