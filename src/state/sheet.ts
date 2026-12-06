import type { ReactNode } from 'react';
import { create } from 'zustand';

/** The bottom sheet that holds a project's full text on phones. */
interface SheetState {
  label: string;
  render: (() => ReactNode) | null;
  open: (label: string, render: () => ReactNode) => void;
  close: () => void;
}

export const useSheet = create<SheetState>((set) => ({
  label: '',
  render: null,
  open: (label, render) => set({ label, render }),
  close: () => set({ render: null }),
}));
