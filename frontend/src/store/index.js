import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api';

// ── Auth Store ────────────────────────────────────────────────
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isLoading: false,

      setAuth: (user, token, refreshToken) => {
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
        set({ user, token, refreshToken });
      },

      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        set({ user: null, token: null, refreshToken: null });
      },

      fetchMe: async () => {
        try {
          const { data } = await api.get('/auth/me');
          set({ user: data.data });
          return data.data;
        } catch {
          get().logout();
          return null;
        }
      },

      updateUser: (updates) => set(state => ({ user: { ...state.user, ...updates } })),

      isAdmin: () => get().user?.role === 'admin',
      isLoggedIn: () => !!get().token,
    }),
    { name: 'shopease-auth', partialize: (state) => ({ token: state.token, refreshToken: state.refreshToken, user: state.user }) }
  )
);

// ── Cart Store ────────────────────────────────────────────────
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      itemCount: 0,
      subtotal: 0,
      shipping: 0,
      total: 0,
      isOpen: false,
      isLoading: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set(state => ({ isOpen: !state.isOpen })),

      fetchCart: async () => {
        set({ isLoading: true });
        try {
          const { data } = await api.get('/cart');
          set({
            items: data.data.items,
            itemCount: data.data.item_count,
            subtotal: data.data.subtotal,
            shipping: data.data.shipping,
            total: data.data.total,
          });
        } catch (err) {
          console.error('Cart fetch error:', err);
        } finally {
          set({ isLoading: false });
        }
      },

      addItem: async (product_id, quantity = 1, variant_id = null) => {
        await api.post('/cart', { product_id, quantity, variant_id });
        get().fetchCart();
      },

      updateItem: async (itemId, quantity) => {
        await api.put(`/cart/${itemId}`, { quantity });
        get().fetchCart();
      },

      removeItem: async (itemId) => {
        await api.delete(`/cart/${itemId}`);
        get().fetchCart();
      },

      clearCart: async () => {
        await api.delete('/cart');
        set({ items: [], itemCount: 0, subtotal: 0, total: 0 });
      },
    }),
    { name: 'shopease-cart', partialize: (state) => ({ items: state.items, itemCount: state.itemCount }) }
  )
);

// ── UI Store ──────────────────────────────────────────────────
export const useUIStore = create((set) => ({
  searchQuery: '',
  searchOpen: false,
  mobileMenuOpen: false,

  setSearchQuery: (q) => set({ searchQuery: q }),
  openSearch: () => set({ searchOpen: true }),
  closeSearch: () => set({ searchOpen: false }),
  toggleMobileMenu: () => set(state => ({ mobileMenuOpen: !state.mobileMenuOpen })),
  closeMobileMenu: () => set({ mobileMenuOpen: false }),
}));
