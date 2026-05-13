"use client";

import { create } from "zustand";

type UIState = {
  queueOpen: boolean;
  openQueue: () => void;
  closeQueue: () => void;
  toggleQueue: () => void;
};

export const useUI = create<UIState>((set) => ({
  queueOpen: false,
  openQueue: () => set({ queueOpen: true }),
  closeQueue: () => set({ queueOpen: false }),
  toggleQueue: () => set((s) => ({ queueOpen: !s.queueOpen })),
}));
