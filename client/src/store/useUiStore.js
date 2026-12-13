import { create } from 'zustand';

export const useUiStore = create((set) => ({
  lenisPaused: false,
  setLenisPaused: (paused) => set({ lenisPaused: paused }),
}));
