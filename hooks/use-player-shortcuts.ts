"use client";

import { useEffect } from "react";
import { usePlayer } from "@/store/player-store";

const SEEK_STEP = 5;
const VOLUME_STEP = 0.05;

function isFromTextField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  if (target.getAttribute("role") === "textbox") return true;
  return false;
}

/**
 * Global keyboard shortcuts for playback. Mounts once via <PlayerShortcuts />
 * in the root layout. Ignores key events originating from text inputs.
 *
 *  Space            → play / pause
 *  ← / →            → seek -5s / +5s
 *  Shift + ← / →    → previous / next track
 *  ↑ / ↓            → volume +/- 5%
 *  M                → mute toggle
 *  S                → shuffle toggle
 *  R                → cycle repeat mode
 */
export function usePlayerShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isFromTextField(e.target)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const {
        togglePlay,
        next,
        previous,
        seek,
        currentTime,
        duration,
        setVolume,
        volume,
        toggleMute,
        toggleShuffle,
        cycleRepeat,
        currentIndex,
      } = usePlayer.getState();

      switch (e.key) {
        case " ":
        case "Spacebar":
          if (currentIndex < 0) return;
          e.preventDefault();
          togglePlay();
          return;
        case "ArrowLeft":
          e.preventDefault();
          if (e.shiftKey) previous();
          else if (currentIndex >= 0)
            seek(Math.max(0, currentTime - SEEK_STEP));
          return;
        case "ArrowRight":
          e.preventDefault();
          if (e.shiftKey) next();
          else if (currentIndex >= 0)
            seek(Math.min(duration || Infinity, currentTime + SEEK_STEP));
          return;
        case "ArrowUp":
          e.preventDefault();
          setVolume(Math.min(1, volume + VOLUME_STEP));
          return;
        case "ArrowDown":
          e.preventDefault();
          setVolume(Math.max(0, volume - VOLUME_STEP));
          return;
        case "m":
        case "M":
          e.preventDefault();
          toggleMute();
          return;
        case "s":
        case "S":
          if (e.shiftKey) return; // Reserve Shift+S for future use
          e.preventDefault();
          toggleShuffle();
          return;
        case "r":
        case "R":
          e.preventDefault();
          cycleRepeat();
          return;
        default:
          return;
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

/** Mount this once in the root layout — it has no UI of its own. */
export function PlayerShortcuts() {
  usePlayerShortcuts();
  return null;
}
