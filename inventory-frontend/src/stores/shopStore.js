import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const initial = {
  activeShopId: null,
  sidebarOpen: false,
};

export const useShopStore = create(
  persist(
    (set) => ({
      ...initial,
      setActiveShop: (shopId) => set({ activeShopId: shopId }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      clearShop: () => set({ activeShopId: null }),
    }),
    {
      name: 'inv-shop',
      partialize: (s) => ({ activeShopId: s.activeShopId }),
    }
  )
);