import { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  LayoutDashboard,
  Store,
  Tags,
  Boxes,
  Truck,
  Users,
  ShoppingCart,
  Receipt,
  Wallet,
  ArrowLeftRight,
  BarChart3,
  LogOut,
  Menu,

  ChevronDown,
  Settings,
  AlertTriangle,
} from 'lucide-react';

import { useAuthStore } from '../stores/authStore.js';
import { useShopStore } from '../stores/shopStore.js';
import { shopApi } from '../api/endpoints.js';
import { queryKeys } from '../utils/queryKeys.js';
import { shopScopedKeyPrefixes } from '../utils/queryKeys.js';

const navItems = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/products', label: 'Products', icon: Boxes },
  { to: '/app/products/low-stock', label: 'Low Stock', icon: AlertTriangle },
  { to: '/app/categories', label: 'Categories', icon: Tags },
  { to: '/app/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/app/customers', label: 'Customers', icon: Users },
  { to: '/app/purchases', label: 'Purchases', icon: ShoppingCart },
  { to: '/app/sales', label: 'Sales', icon: Receipt },
  { to: '/app/expenses', label: 'Expenses', icon: Wallet },
  { to: '/app/stock-movements', label: 'Stock Movements', icon: ArrowLeftRight },
  { to: '/app/reports', label: 'Reports', icon: BarChart3 },
  { to: '/app/shops', label: 'Shops', icon: Store },
];

function ShopSwitcher() {
  const queryClient = useQueryClient();
  const activeShopId = useShopStore((s) => s.activeShopId);
  const setActiveShop = useShopStore((s) => s.setActiveShop);
  const [open, setOpen] = useState(false);

  const { data: shops = [] } = useQuery({
    queryKey: queryKeys.shops(),
    queryFn: async () => (await shopApi.list()).data,
    staleTime: 60 * 1000,
  });

  const activeShop = shops.find((s) => s._id === activeShopId);

  useEffect(() => {
    if (!shops.length) return;
    if (!activeShop || activeShop.status === 'INACTIVE') {
      const firstActive = shops.find((s) => s.status === 'ACTIVE');
      if (firstActive && firstActive._id !== activeShopId) {
        switchShop(firstActive._id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shops, activeShopId]);

  function switchShop(id) {
    if (id === activeShopId) {
      setOpen(false);
      return;
    }
    setActiveShop(id);
    // invalidate all shop-scoped queries
    queryClient.invalidateQueries({
      predicate: (q) =>
        q.queryKey &&
        q.queryKey[0] &&
        shopScopedKeyPrefixes.includes(q.queryKey[0]),
    });
    setOpen(false);
    toast.success('Shop switched');
  }

  if (!shops.length) {
    return (
      <Link to="/app/shops" className="btn btn-xs btn-outline">
        Create a shop
      </Link>
    );
  }

  return (
    <div className="dropdown">
      <button
        type="button"
        className="btn btn-sm btn-outline gap-2 max-w-[200px]"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Store size={16} />
        <span className="truncate">{activeShop ? activeShop.name : 'Select shop'}</span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <ul
          className="dropdown-content z-50 mt-2 menu p-2 shadow bg-base-100 rounded-box border border-base-300 w-64"
          role="listbox"
        >
          {shops.map((s) => (
            <li key={s._id}>
              <button
                type="button"
                className={`flex items-center justify-between ${
                  s._id === activeShopId ? 'bg-base-200 font-semibold' : ''
                } ${s.status === 'INACTIVE' ? 'opacity-60' : ''}`}
                onClick={() => switchShop(s._id)}
                disabled={s.status === 'INACTIVE'}
                role="option"
                aria-selected={s._id === activeShopId}
              >
                <span className="truncate">{s.name}</span>
                {s._id === activeShopId && <span className="badge badge-primary badge-xs" />}
              </button>
            </li>
          ))}
          <li className="border-t border-base-300 mt-1 pt-1">
            <Link
              to="/app/shops"
              className="text-primary"
              onClick={() => setOpen(false)}
            >
              <Settings size={14} /> Manage shops
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}

function UserMenu() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);
  const [open, setOpen] = useState(false);

  function logout() {
    clear();
    queryClient.clear();
    toast.success('Signed out');
    navigate('/login', { replace: true });
  }

  return (
    <div className="dropdown dropdown-end">
      <button
        type="button"
        className="btn btn-sm btn-ghost gap-2"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <div className="avatar avatar-placeholder">
          <div className="bg-primary text-primary-content w-8 rounded-full">
            <span className="text-xs">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
        </div>
        <span className="hidden sm:inline truncate max-w-[120px]">
          {user?.name || 'User'}
        </span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <ul
          className="dropdown-content z-50 mt-2 menu p-2 shadow bg-base-100 rounded-box border border-base-300 w-52"
          role="menu"
        >
          <li className="menu-title">
            <span className="truncate">{user?.email}</span>
          </li>
          <li>
            <Link to="/app/settings/shop" onClick={() => setOpen(false)}>
              <Settings size={14} /> Shop settings
            </Link>
          </li>
          <li>
            <button type="button" onClick={logout} className="text-error">
              <LogOut size={14} /> Sign out
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}

function Breadcrumbs() {
  const location = useLocation();
  const path = location.pathname;
  const parts = path.split('/').filter(Boolean);
  if (parts.length <= 1) return null;

  const crumbs = [];
  let acc = '';
  parts.forEach((p, i) => {
    acc += `/${p}`;
    // skip dynamic id segments for labels
    const isLikelyId = i > 0 && /^[a-f\d]{24}$/.test(p);
    if (isLikelyId) {
      crumbs.push({ label: 'Details', to: acc });
    } else {
      const label = p
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      crumbs.push({ label, to: acc });
    }
  });

  return (
    <div className="text-xs breadcrumbs py-1">
      <ul>
        {crumbs.map((c, i) => (
          <li key={c.to}>
            {i === crumbs.length - 1 ? (
              <span className="font-semibold text-base-content">{c.label}</span>
            ) : (
              <Link to={c.to} className="text-base-content/60">
                {c.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AppLayout() {
  const location = useLocation();
  const sidebarOpen = useShopStore((s) => s.sidebarOpen);
  const setSidebarOpen = useShopStore((s) => s.setSidebarOpen);
  const activeShopId = useShopStore((s) => s.activeShopId);
  const { data: shops = [] } = useQuery({
    queryKey: queryKeys.shops(),
    queryFn: async () => (await shopApi.list()).data,
    staleTime: 60 * 1000,
  });

  // Close mobile sidebar on navigation
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname, setSidebarOpen]);

  const hasActiveShop =
    !!activeShopId && shops.some((s) => s._id === activeShopId && s.status === 'ACTIVE');
  const noShops = shops.length === 0;
  const isShopsRoute = location.pathname.startsWith('/app/shops');

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 flex items-center gap-2 border-b border-base-300">
        <span className="grid place-content-center w-9 h-9 rounded-lg bg-primary text-primary-content">
          <Package2 />
        </span>
        <div className="flex flex-col leading-tight">
          <span className="font-semibold">Inventory MS</span>
          <span className="text-[11px] text-base-content/60">Small business</span>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        <ul className="menu menu-md w-full gap-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `rounded-lg ${isActive ? 'active font-semibold' : ''}`
                }
              >
                <item.icon size={16} /> {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-base-200">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 bg-base-100 border-r border-base-300 z-30">
        {SidebarContent}
      </aside>

      {/* Mobile drawer */}
      <div className="lg:hidden drawer">
        <input
          id="app-drawer"
          type="checkbox"
          className="grow"
          checked={sidebarOpen}
          onChange={(e) => setSidebarOpen(e.target.checked)}
        />
        <div className="drawer-side z-40">
          <label
            htmlFor="app-drawer"
            className="drawer-overlay"
            aria-label="Close sidebar"
          />
          <div className="min-h-full w-72 bg-base-100 border-r border-base-300">
            {SidebarContent}
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 bg-base-100/80 backdrop-blur border-b border-base-300">
          <div className="flex items-center gap-3 px-4 h-14">
            <button
              type="button"
              className="btn btn-ghost btn-sm lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div className="flex-1 min-w-0">
              <Breadcrumbs />
            </div>
            <ShopSwitcher />
            <UserMenu />
          </div>
        </header>

        <main className="p-4 sm:p-6 max-w-screen-2xl mx-auto">
          {!isShopsRoute && !noShops && !hasActiveShop && (
            <div className="alert alert-warning mb-4">
              <AlertTriangle size={18} />
              <span>
                This shop is no longer active. Select another shop from the
                switcher.
              </span>
            </div>
          )}
          {!isShopsRoute && noShops && (
            <div className="alert alert-info mb-4">
              <Store size={18} />
              <span>
                You haven&apos;t created a shop yet.{' '}
                <Link to="/app/shops" className="link link-hover font-semibold">
                  Create your first shop
                </Link>{' '}
                to get started.
              </span>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// Local icon to avoid extra import in JSX root group above
function Package2() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m7.5 4.27 9 5.15" />
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="M3.3 7 12 12l8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}