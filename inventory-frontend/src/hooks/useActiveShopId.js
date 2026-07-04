// Hooks the active shop id; returns fallback if invalid.
import { useShopStore } from '../stores/shopStore.js';

export function useActiveShopId() {
  return useShopStore((s) => s.activeShopId);
}