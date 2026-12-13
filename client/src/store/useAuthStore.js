import { create } from 'zustand';
import { apiFetch, onServerWaking } from '../lib/api';

export const useAuthStore = create((set) => {
  onServerWaking((waking) => set({ serverWaking: waking }));

  return {
    user: null,
    loading: true,
    serverWaking: false,

    fetchMe: async () => {
      set({ loading: true });
      try {
        const data = await apiFetch('/auth/me', {}, { retries: 1 });
        set({ user: data?.user || null, loading: false });
      } catch {
        set({ user: null, loading: false });
      }
    },

    login: async (email, password) => {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      set({ user: data.user });
      return data.user;
    },

    register: async (name, email, password) => {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      set({ user: data.user });
      return data.user;
    },

    logout: async () => {
      try {
        await apiFetch('/auth/logout', { method: 'POST' }, { retries: 0 });
      } finally {
        set({ user: null });
      }
    },
  };
});
