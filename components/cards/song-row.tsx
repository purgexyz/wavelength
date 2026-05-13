"use client";

import { Play } from "lucide-react";
import { CoverArt } from "@/components/cards/cover-art";
import { Equalizer } from "@/components/ui/equalizer";
import { LikeButton } from "@/components/player/like-button";
import { useCurrentSong, usePlayer } from "@/store/player-store";
import { formatTime, cn } from "@/lib/utils";
import type { Song } from "@/types";

type SongRowProps = {
  song: Song;
  index: number;
  /** Queue context for prev/next inside this list. */
  queue: Song[];
  /** Hide the small cover art for compact lists. */
  compact?: boolean;
  /** Hide the index column (used in queue panel). */
  hideIndex?: boolean;
};

export function SongRow({
  song,
  index,
  queue,
  compact,
  hideIndex,
}: SongRowProps) {
  const current = useCurrentSong();
  const isPlaying = usePlayer((s) => s.isPlaying);
  const togglePlay = usePlayer((s) => s.togglePlay);
  const playSong = usePlayer((s) => s.playSong);

  const isCurrent = current?.id === song.id;
  const showPlaying = isCurrent && isPlaying;

  const onActivate = () => {
    if (isCurrent) togglePlay();
    else playSong(song, queue);
  };

  return (
    <div
      className={cn(
        "group relative grid w-full items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-surface-hover focus-within:bg-surface-hover",
        hideIndex
          ? "grid-cols-[1fr_auto_auto] sm:grid-cols-[4fr_3fr_auto_minmax(50px,1fr)]"
          : "grid-cols-[24px_1fr_auto_auto] sm:grid-cols-[24px_4fr_3fr_auto_minmax(50px,1fr)]",
        isCurrent && "bg-surface-hover/70",
      )}
    >
      {/* Stretched click target. */}
      <button
        type="button"
        onClick={onActivate}
        aria-label={
          showPlaying ? `Pause ${song.title}` : `Play ${song.title}`
        }
        className="absolute inset-0 z-0 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />

      {!hideIndex && (
        <div className="pointer-events-none relative grid h-6 w-6 place-items-center text-sm text-muted">
          {showPlaying ? (
            <Equalizer />
          ) : (
            <>
              <span className="group-hover:hidden">{index + 1}</span>
              <Play className="hidden h-4 w-4 fill-current text-foreground group-hover:block" />
            </>
          )}
        </div>
      )}

      <div className="pointer-events-none relative flex min-w-0 items-center gap-3">
        {!compact && (
          <CoverArt
            colors={song.colors}
            seed={song.id}
            imageUrl={song.coverUrl}
            alt={song.title}
            rounded="sm"
            className="h-10 w-10 shrink-0"
          />
        )}
        <div className="min-w-0">
          <p
            className={cn(
              "truncate text-sm font-medium",
              isCurrent ? "text-accent" : "text-foreground",
            )}
          >
            {song.title}
          </p>
          <p className="truncate text-xs text-muted">{song.artist}</p>
        </div>
      </div>

      <p className="pointer-events-none relative hidden truncate text-xs text-muted sm:block">
        {song.album}
      </p>

      <div className="pointer-events-auto relative z-10 transition-opacity duration-150 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
        <LikeButton song={song} size="sm" bare />
      </div>

      <p className="pointer-events-none relative text-right text-xs tabular-nums text-muted">
        {formatTime(song.duration)}
      </p>
    </div>
  );
}
