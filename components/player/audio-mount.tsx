"use client";

import { useEffect, useRef, useState } from "react";
import { usePlayer } from "@/store/player-store";

/**
 * Single global <audio> element. Subscribes to the Zustand store so the rest
 * of the UI never has to touch the DOM. Mounted once in the root layout.
 *
 * Note: we deliberately do NOT set `crossOrigin="anonymous"` — some upstream
 * stream nodes don't include CORS headers, and we don't need cross-origin
 * audio access for plain playback.
 */
export function AudioMount() {
  const ref = useRef<HTMLAudioElement | null>(null);
  // Track the failed song id alongside the title so the banner only shows for
  // *that* song. When the song changes, the banner is hidden by derivation —
  // no clearing effect needed (which keeps React Compiler happy).
  const [streamError, setStreamError] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const isPlaying = usePlayer((s) => s.isPlaying);
  const volume = usePlayer((s) => s.volume);
  const muted = usePlayer((s) => s.muted);
  const queue = usePlayer((s) => s.queue);
  const currentIndex = usePlayer((s) => s.currentIndex);
  const seekTarget = usePlayer((s) => s.currentTime);

  const setCurrentTime = usePlayer((s) => s._setCurrentTime);
  const setDuration = usePlayer((s) => s._setDuration);
  const onEnded = usePlayer((s) => s._onEnded);
  const next = usePlayer((s) => s.next);
  const pause = usePlayer((s) => s.pause);

  const currentSong = currentIndex >= 0 ? queue[currentIndex] : null;
  const src = currentSong?.audio ?? "";
  const showError =
    streamError && currentSong && streamError.id === currentSong.id;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.volume = muted ? 0 : volume;
  }, [volume, muted]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!src) {
      el.pause();
      return;
    }
    if (isPlaying) {
      const p = el.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          /* Autoplay can be blocked until first user gesture; ignore. */
        });
      }
    } else {
      el.pause();
    }
  }, [isPlaying, src]);

  // External seeks: only apply when the diff is large (otherwise we'd fight
  // the timeupdate handler).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (Math.abs(el.currentTime - seekTarget) > 0.75) {
      try {
        el.currentTime = seekTarget;
      } catch {
        /* Some browsers throw before metadata loads. */
      }
    }
  }, [seekTarget]);

  return (
    <>
      <audio
        ref={ref}
        src={src || undefined}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          // Restore persisted position once metadata is available.
          const target = usePlayer.getState().currentTime;
          if (
            target > 0 &&
            Math.abs(e.currentTarget.currentTime - target) > 0.75
          ) {
            try {
              e.currentTarget.currentTime = target;
            } catch {
              /* Some browsers throw if the target is out of range. */
            }
          }
        }}
        onEnded={onEnded}
        onError={() => {
          if (!src || !currentSong) return;
          setStreamError({ id: currentSong.id, title: currentSong.title });
          // If we have more in the queue, try the next track; otherwise stop.
          if (queue.length > 1 && currentIndex < queue.length - 1) {
            next();
          } else {
            pause();
          }
        }}
      />
      {showError && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-black/85 px-4 py-2 text-xs text-muted-strong shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)] backdrop-blur"
        >
          Couldn&rsquo;t stream &ldquo;{streamError.title}&rdquo;. Skipping&hellip;
        </div>
      )}
    </>
  );
}
