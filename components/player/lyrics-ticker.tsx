"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useCurrentSong, usePlayer } from "@/store/player-store";
import { useLyrics } from "@/hooks/use-lyrics";
import { useUI } from "@/store/ui-store";
import { activeLineIndex } from "@/lib/lyrics";
import { cn } from "@/lib/utils";

/**
 * Single-line "current lyric" ticker shown in the player bar. Renders
 * nothing unless synced lyrics are available for the current track —
 * we never want to take up space with a placeholder here.
 */
export function LyricsTicker({ className }: { className?: string }) {
  const song = useCurrentSong();
  const currentTime = usePlayer((s) => s.currentTime);
  const openLyrics = useUI((s) => s.openLyrics);
  const { data: lyrics } = useLyrics(song);

  const synced = lyrics?.synced ?? null;

  const activeText = useMemo(() => {
    if (!synced || synced.length === 0) return null;
    const idx = activeLineIndex(synced, currentTime);
    // Hide the ticker during the intro/instrumental until vocals start —
    // otherwise the same line sits there for ages and looks frozen.
    if (idx < 0) return null;
    return synced[idx]?.text || null;
  }, [synced, currentTime]);

  if (!activeText) return null;

  return (
    <Link
      href="/now-playing"
      onClick={openLyrics}
      title="Open lyrics"
      aria-label="Open lyrics"
      className={cn(
        "group/ticker block max-w-full truncate text-xs italic text-muted-strong transition-colors hover:text-foreground",
        className,
      )}
    >
      <span aria-hidden className="mr-1 text-muted">
        ♪
      </span>
      {activeText}
    </Link>
  );
}
