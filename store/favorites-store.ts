"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Song } from "@/types";

type FavoritesState = {
  /** Liked songs, newest first. The whole Song is stored so the Liked page
   *  works offline without re-fetching from the API. */
  likedSongs: Song[];
  toggleLike: (song: Song) => void;
  isLiked: (id: string) => boolean;
};

export const useFavorites = create<FavoritesState>()(
  persist(
    (set, get) => ({
      likedSongs: [],
      toggleLike: (song) =>
        set((s) => {
          const exists = s.likedSongs.some((x) => x.id === song.id);
          if (exists) {
            return { likedSongs: s.likedSongs.filter((x) => x.id !== song.id) };
          }
          return { likedSongs: [song, ...s.likedSongs] };
        }),
      isLiked: (id) => get().likedSongs.some((s) => s.id === id),
    }),
    {
      name: "wavelength-favorites",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

/** Reactive helper for components that need to react to like changes. */
export function useIsLiked(id: string | undefined): boolean {
  return useFavorites((s) =>
    id ? s.likedSongs.some((song) => song.id === id) : false,
  );
}
