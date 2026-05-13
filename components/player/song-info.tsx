"use client";

import { useCurrentSong } from "@/store/player-store";
import { CoverArt } from "@/components/cards/cover-art";

export function SongInfo() {
  const song = useCurrentSong();

  if (!song) {
    return (
      <div className="flex min-w-0 items-center gap-3">
        <div className="h-14 w-14 shrink-0 rounded-md bg-surface-elevated" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            Pick a track to get started
          </p>
          <p className="truncate text-xs text-muted">
            Tap any song or playlist
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-3">
      <CoverArt
        colors={song.colors}
        seed={song.id}
        imageUrl={song.coverUrl}
        alt={song.title}
        rounded="sm"
        className="h-14 w-14 shrink-0"
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {song.title}
        </p>
        <p className="truncate text-xs text-muted hover:underline">
          {song.artist}
        </p>
      </div>
    </div>
  );
}
