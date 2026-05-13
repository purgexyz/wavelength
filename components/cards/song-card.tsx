"use client";

import { Pause, Play } from "lucide-react";
import { useCurrentSong, usePlayer } from "@/store/player-store";
import { CoverArt } from "@/components/cards/cover-art";
import { Equalizer } from "@/components/ui/equalizer";
import { LikeButton } from "@/components/player/like-button";
import type { Song } from "@/types";
import { cn } from "@/lib/utils";

type SongCardProps = {
  song: Song;
  /** Queue context — the surrounding list, so prev/next work as expected. */
  queue?: Song[];
};

export function SongCard({ song, queue }: SongCardProps) {
  const current = useCurrentSong();
  const isPlaying = usePlayer((s) => s.isPlaying);
  const togglePlay = usePlayer((s) => s.togglePlay);
  const playSong = usePlayer((s) => s.playSong);

  const isCurrent = current?.id === song.id;
  const showPlaying = isCurrent && isPlaying;

  const onActivate = () => {
    if (isCurrent) togglePlay();
    else playSong(song, queue ?? [song]);
  };

  return (
    <div className="group relative flex flex-col gap-3 rounded-lg bg-surface-elevated/70 p-3 transition-colors hover:bg-surface-hover focus-within:bg-surface-hover">
      {/* Click target spans the entire card and sits behind the like button. */}
      <button
        type="button"
        onClick={onActivate}
        aria-label={showPlaying ? `Pause ${song.title}` : `Play ${song.title}`}
        className="absolute inset-0 z-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      <div className="pointer-events-none relative">
        <CoverArt
          colors={song.colors}
          seed={song.id}
          imageUrl={song.coverUrl}
          alt={song.title}
          rounded="md"
          className="shadow-[0_8px_24px_-12px_rgba(0,0,0,0.7)]"
        />
        <span
          aria-hidden
          className={cn(
            "absolute bottom-2 right-2 grid h-10 w-10 place-items-center rounded-full bg-accent text-black shadow-[0_8px_24px_-12px_rgba(29,185,84,0.7)] transition-all duration-200",
            // On touch devices the play affordance is always visible; on
            // hover-capable devices it slides up on hover.
            "translate-y-0 opacity-100 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100",
            isCurrent && "md:translate-y-0 md:opacity-100",
          )}
        >
          {showPlaying ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="h-5 w-5 translate-x-[1px] fill-current" />
          )}
        </span>
        <div className="pointer-events-auto absolute left-2 top-2 z-10 opacity-100 transition-opacity duration-200 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
          <LikeButton song={song} size="sm" />
        </div>
      </div>
      <div className="pointer-events-none relative min-w-0">
        <div className="flex items-center gap-2">
          <p
            className={cn(
              "truncate text-sm font-semibold",
              isCurrent ? "text-accent" : "text-foreground",
            )}
          >
            {song.title}
          </p>
          {showPlaying && <Equalizer className="shrink-0" />}
        </div>
        <p className="truncate text-xs text-muted">{song.artist}</p>
      </div>
    </div>
  );
}
