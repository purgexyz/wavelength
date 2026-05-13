"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Song } from "@/types";

type RepeatMode = "off" | "all" | "one";

const HISTORY_LIMIT = 50;

type PlayerState = {
  queue: Song[];
  /** Recently-played songs, newest first. */
  history: Song[];
  currentIndex: number;
  isPlaying: boolean;
  volume: number;
  muted: boolean;
  currentTime: number;
  duration: number;
  shuffle: boolean;
  repeat: RepeatMode;

  /** Replace the queue and start playback at `startIndex`. */
  playQueue: (queue: Song[], startIndex?: number) => void;
  /** Play a single song. If `queue` is provided, it becomes the new queue. */
  playSong: (song: Song, queue?: Song[]) => void;
  togglePlay: () => void;
  pause: () => void;
  resume: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;

  /** Append a song to the end of the queue. */
  addToQueue: (song: Song) => void;
  /** Insert a song immediately after the currently-playing track. */
  playNext: (song: Song) => void;
  /** Remove a song from the queue by id. */
  removeFromQueue: (id: string) => void;
  /** Move a queue item from one index to another. */
  moveQueueItem: (from: number, to: number) => void;
  /** Clear the queue entirely. */
  clearQueue: () => void;
  /** Clear the recently-played list. */
  clearHistory: () => void;

  /** Internal — called by the audio element. */
  _setCurrentTime: (t: number) => void;
  _setDuration: (d: number) => void;
  _onEnded: () => void;
};

/**
 * Push the currently-playing song onto the history stack (newest first),
 * deduping and capping length.
 */
function pushHistory(history: Song[], song: Song | undefined): Song[] {
  if (!song) return history;
  return [song, ...history.filter((s) => s.id !== song.id)].slice(
    0,
    HISTORY_LIMIT,
  );
}

export const usePlayer = create<PlayerState>()(
  persist(
    (set, get) => ({
      queue: [],
      history: [],
      currentIndex: -1,
      isPlaying: false,
      volume: 0.75,
      muted: false,
      currentTime: 0,
      duration: 0,
      shuffle: false,
      repeat: "off",

      playQueue: (queue, startIndex = 0) => {
        if (queue.length === 0) return;
        const clamped = Math.max(0, Math.min(startIndex, queue.length - 1));
        const prev = get();
        const currentSong = prev.queue[prev.currentIndex];
        set({
          queue,
          currentIndex: clamped,
          isPlaying: true,
          currentTime: 0,
          duration: queue[clamped]?.duration ?? 0,
          history: pushHistory(prev.history, currentSong),
        });
      },

      playSong: (song, queue) => {
        const nextQueue = queue ?? [song];
        const index = nextQueue.findIndex((s) => s.id === song.id);
        const startIndex = index >= 0 ? index : 0;
        const prev = get();
        const currentSong = prev.queue[prev.currentIndex];
        set({
          queue: nextQueue,
          currentIndex: startIndex,
          isPlaying: true,
          currentTime: 0,
          duration: song.duration,
          history: pushHistory(prev.history, currentSong),
        });
      },

      togglePlay: () => {
        const { currentIndex, isPlaying } = get();
        if (currentIndex < 0) return;
        set({ isPlaying: !isPlaying });
      },

      pause: () => set({ isPlaying: false }),
      resume: () => {
        if (get().currentIndex >= 0) set({ isPlaying: true });
      },

      next: () => {
        const { queue, currentIndex, repeat, shuffle, history } = get();
        if (queue.length === 0) return;
        const currentSong = queue[currentIndex];
        if (repeat === "one") {
          set({ currentTime: 0, isPlaying: true });
          return;
        }
        let nextIndex: number;
        if (shuffle) {
          if (queue.length === 1) {
            nextIndex = 0;
          } else {
            do {
              nextIndex = Math.floor(Math.random() * queue.length);
            } while (nextIndex === currentIndex);
          }
        } else {
          nextIndex = currentIndex + 1;
          if (nextIndex >= queue.length) {
            if (repeat === "all") nextIndex = 0;
            else {
              set({
                isPlaying: false,
                currentTime: 0,
                history: pushHistory(history, currentSong),
              });
              return;
            }
          }
        }
        set({
          currentIndex: nextIndex,
          isPlaying: true,
          currentTime: 0,
          duration: queue[nextIndex]?.duration ?? 0,
          history: pushHistory(history, currentSong),
        });
      },

      previous: () => {
        const { queue, currentIndex, currentTime, history } = get();
        if (queue.length === 0) return;
        // Restart current track if we're past the 3-second mark.
        if (currentTime > 3) {
          set({ currentTime: 0 });
          return;
        }
        // Otherwise jump back: prefer the previous queue item, fall back to history.
        if (currentIndex > 0) {
          set({
            currentIndex: currentIndex - 1,
            isPlaying: true,
            currentTime: 0,
            duration: queue[currentIndex - 1]?.duration ?? 0,
          });
          return;
        }
        const fromHistory = history[0];
        if (fromHistory) {
          set({
            queue: [fromHistory, ...queue],
            currentIndex: 0,
            isPlaying: true,
            currentTime: 0,
            duration: fromHistory.duration,
            history: history.slice(1),
          });
          return;
        }
        set({ currentTime: 0 });
      },

      seek: (seconds) => set({ currentTime: Math.max(0, seconds) }),
      setVolume: (v) =>
        set({ volume: Math.max(0, Math.min(1, v)), muted: v === 0 }),
      toggleMute: () => set((s) => ({ muted: !s.muted })),
      toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),
      cycleRepeat: () =>
        set((s) => ({
          repeat:
            s.repeat === "off" ? "all" : s.repeat === "all" ? "one" : "off",
        })),

      addToQueue: (song) =>
        set((s) => {
          if (s.queue.length === 0) {
            return {
              queue: [song],
              currentIndex: 0,
              duration: song.duration,
              currentTime: 0,
            };
          }
          // Avoid stacking the exact same song at the tail.
          if (s.queue[s.queue.length - 1]?.id === song.id) return s;
          return { queue: [...s.queue, song] };
        }),

      playNext: (song) =>
        set((s) => {
          if (s.currentIndex < 0) {
            return {
              queue: [song],
              currentIndex: 0,
              isPlaying: true,
              currentTime: 0,
              duration: song.duration,
            };
          }
          const insertAt = s.currentIndex + 1;
          // Strip a pre-existing copy of `song` (outside the current slot) so we
          // don't end up with duplicates.
          const stripped: Song[] = [];
          let removedBeforeInsert = 0;
          s.queue.forEach((track, i) => {
            if (track.id === song.id && i !== s.currentIndex) {
              if (i < insertAt) removedBeforeInsert += 1;
              return;
            }
            stripped.push(track);
          });
          const target = insertAt - removedBeforeInsert;
          const next = [
            ...stripped.slice(0, target),
            song,
            ...stripped.slice(target),
          ];
          return { queue: next };
        }),

      removeFromQueue: (id) =>
        set((s) => {
          const idx = s.queue.findIndex((t) => t.id === id);
          if (idx < 0) return s;
          const newQueue = s.queue.filter((_, i) => i !== idx);
          if (idx === s.currentIndex) {
            if (newQueue.length === 0) {
              return {
                queue: [],
                currentIndex: -1,
                isPlaying: false,
                currentTime: 0,
                duration: 0,
              };
            }
            const nextIdx = Math.min(idx, newQueue.length - 1);
            return {
              queue: newQueue,
              currentIndex: nextIdx,
              currentTime: 0,
              duration: newQueue[nextIdx]?.duration ?? 0,
            };
          }
          const newIdx = idx < s.currentIndex ? s.currentIndex - 1 : s.currentIndex;
          return { queue: newQueue, currentIndex: newIdx };
        }),

      moveQueueItem: (from, to) =>
        set((s) => {
          if (
            from === to ||
            from < 0 ||
            to < 0 ||
            from >= s.queue.length ||
            to >= s.queue.length
          ) {
            return s;
          }
          const next = [...s.queue];
          const [item] = next.splice(from, 1);
          next.splice(to, 0, item);

          let newIdx = s.currentIndex;
          if (from === s.currentIndex) {
            newIdx = to;
          } else if (from < s.currentIndex && to >= s.currentIndex) {
            newIdx = s.currentIndex - 1;
          } else if (from > s.currentIndex && to <= s.currentIndex) {
            newIdx = s.currentIndex + 1;
          }
          return { queue: next, currentIndex: newIdx };
        }),

      clearQueue: () =>
        set({
          queue: [],
          currentIndex: -1,
          isPlaying: false,
          currentTime: 0,
          duration: 0,
        }),

      clearHistory: () => set({ history: [] }),

      _setCurrentTime: (t) => set({ currentTime: t }),
      _setDuration: (d) =>
        set({
          duration: d || get().queue[get().currentIndex]?.duration || 0,
        }),
      _onEnded: () => get().next(),
    }),
    {
      name: "wavelength-player",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        queue: state.queue,
        currentIndex: state.currentIndex,
        currentTime: state.currentTime,
        history: state.history,
        volume: state.volume,
        muted: state.muted,
        shuffle: state.shuffle,
        repeat: state.repeat,
      }),
      merge: (persisted, current) => {
        // Always start paused on rehydrate — browsers block autoplay anyway.
        const merged = { ...current, ...(persisted as Partial<PlayerState>) };
        return { ...merged, isPlaying: false };
      },
    },
  ),
);

export function useCurrentSong(): Song | null {
  return usePlayer((s) =>
    s.currentIndex >= 0 ? s.queue[s.currentIndex] ?? null : null,
  );
}
