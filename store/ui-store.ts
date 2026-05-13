"use client";

import { create } from "zustand";

type UIState = {
  queueOpen: boolean;
  openQueue: () => void;
  closeQueue: () => void;
  toggleQueue: () => void;

  /** Whether the lyrics panel is shown on the now-playing page. */
  lyricsOpen: boolean;
  openLyrics: () => void;
  closeLyrics: () => void;
  toggleLyrics: () => void;
};

export const useUI = create<UIState>((set) => ({
  queueOpen: false,
  openQueue: () => set({ queueOpen: true }),
  closeQueue: () => set({ queueOpen: false }),
  toggleQueue: () => set((s) => ({ queueOpen: !s.queueOpen })),

  lyricsOpen: false,
  openLyrics: () => set({ lyricsOpen: true }),
  closeLyrics: () => set({ lyricsOpen: false }),
  toggleLyrics: () => set((s) => ({ lyricsOpen: !s.lyricsOpen })),
}));
