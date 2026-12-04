import { create } from 'zustand';
import type { ProjectMedia } from '../content/projects';

interface LightboxState {
  items: ProjectMedia[];
  index: number;
  open: (items: ProjectMedia[], index: number) => void;
  close: () => void;
  step: (delta: number) => void;
}

export const useLightbox = create<LightboxState>((set) => ({
  items: [],
  index: -1,
  open: (items, index) => set({ items, index }),
  close: () => set({ index: -1 }),
  step: (delta) => set((s) => ({ index: (s.index + delta + s.items.length) % s.items.length })),
}));
