"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useCurrentSong, usePlayer } from "@/store/player-store";
import { PlayButton } from "@/components/player/play-button";
import type { Song } from "@/types";
import { cn } from "@/lib/utils";

type PlayCollectionButtonProps = {
  /** Pre-loaded queue to play when the user hits play. */
  queue: Song[];
  size?: "md" | "lg";
  className?: string;
  disabled?: boolean;
  loading?: boolean;
};

/**
 * Big play button used on collection (playlist/album) headers. Stays in sync
 * with the global player so it shows "pause" when this collection is the one
 * currently playing.
 */
export function PlayCollectionButton({
  queue,
  size = "lg",
  className,
  disabled,
  loading,
}: PlayCollectionButtonProps) {
  const playQueue = usePlayer((s) => s.playQueue);
  const togglePlay = usePlayer((s) => s.togglePlay);
  const current = useCurrentSong();
  const isPlaying = usePlayer((s) => s.isPlaying);
  const [busy, setBusy] = useState(false);

  const ids = new Set(queue.map((s) => s.id));
  const isCurrent = current ? ids.has(current.id) : false;
  const showPlaying = isCurrent && isPlaying;

  const onClick = async () => {
    if (disabled || loading) return;
    if (isCurrent) {
      togglePlay();
      return;
    }
    if (queue.length === 0) return;
    setBusy(true);
    try {
      playQueue(queue, 0);
    } finally {
      setBusy(false);
    }
  };

  if (loading || busy) {
    const dim = size === "lg" ? "h-14 w-14" : "h-10 w-10";
    return (
      <span
        className={cn(
          "grid place-items-center rounded-full bg-accent text-black shadow-[0_8px_24px_-12px_rgba(29,185,84,0.7)]",
          dim,
          className,
        )}
        aria-label="Loading"
      >
        <Loader2 className={cn(size === "lg" ? "h-6 w-6" : "h-5 w-5", "animate-spin")} />
      </span>
    );
  }

  return (
    <PlayButton
      playing={showPlaying}
      onToggle={onClick}
      size={size}
      className={className}
      label={isCurrent ? "Pause" : "Play"}
    />
  );
}
