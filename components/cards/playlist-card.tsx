"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { CoverArt } from "@/components/cards/cover-art";
import { PlayButton } from "@/components/player/play-button";
import { useCurrentSong, usePlayer } from "@/store/player-store";
import { fetchTrending } from "@/lib/audius";
import type { Playlist, Song } from "@/types";
import { cn } from "@/lib/utils";

type PlaylistCardProps = {
  playlist: Playlist;
};

export function PlaylistCard({ playlist }: PlaylistCardProps) {
  const playQueue = usePlayer((s) => s.playQueue);
  const togglePlay = usePlayer((s) => s.togglePlay);
  const current = useCurrentSong();
  const isPlaying = usePlayer((s) => s.isPlaying);

  const [loadingPlay, setLoadingPlay] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cachedQueue, setCachedQueue] = useState<Song[] | null>(null);

  const isCurrent = cachedQueue?.some((s) => s.id === current?.id) ?? false;
  const showPlaying = isCurrent && isPlaying;

  const onPlay = async () => {
    if (isCurrent) {
      togglePlay();
      return;
    }
    setError(null);
    try {
      let queue = cachedQueue;
      if (!queue) {
        setLoadingPlay(true);
        queue = await fetchTrending({ genre: playlist.genre, limit: 20 });
        setCachedQueue(queue);
      }
      if (queue.length === 0) {
        setError("No tracks available");
        return;
      }
      playQueue(queue, 0);
    } catch {
      setError("Couldn't load tracks");
    } finally {
      setLoadingPlay(false);
    }
  };

  return (
    <div className="group relative flex flex-col gap-3 rounded-lg bg-surface-elevated/70 p-3 transition-colors hover:bg-surface-hover focus-within:bg-surface-hover">
      {/* Stretched link covers the whole card for navigation, but stays below the play button. */}
      <Link
        href={`/playlist/${playlist.id}`}
        aria-label={`Open ${playlist.title}`}
        className="absolute inset-0 z-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      <div className="relative pointer-events-none">
        <CoverArt colors={playlist.colors} seed={playlist.id} rounded="md" />
        <div
          className={cn(
            "pointer-events-auto absolute bottom-2 right-2 z-10 translate-y-2 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100",
            (loadingPlay || isCurrent) && "translate-y-0 opacity-100",
          )}
        >
          {loadingPlay ? (
            <span
              className="grid h-10 w-10 place-items-center rounded-full bg-accent text-black shadow-[0_8px_24px_-12px_rgba(29,185,84,0.7)]"
              aria-label="Loading tracks"
            >
              <Loader2 className="h-5 w-5 animate-spin" />
            </span>
          ) : (
            <PlayButton playing={showPlaying} onToggle={onPlay} />
          )}
        </div>
      </div>
      <div className="pointer-events-none relative min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">
          {playlist.title}
        </p>
        <p className="line-clamp-2 text-xs text-muted">
          {error ?? playlist.description}
        </p>
      </div>
    </div>
  );
}
