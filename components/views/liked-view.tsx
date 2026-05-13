"use client";

import { Clock3, Heart } from "lucide-react";
import { useFavorites } from "@/store/favorites-store";
import { PlayCollectionButton } from "@/components/player/play-collection-button";
import { SongRow } from "@/components/cards/song-row";
import { EmptyState } from "@/components/ui/error-state";
import { cn, formatTime } from "@/lib/utils";

export function LikedView() {
  const likedSongs = useFavorites((s) => s.likedSongs);
  const total = likedSongs.reduce((acc, s) => acc + s.duration, 0);

  return (
    <div className="fade-up flex flex-col gap-6">
      <header
        className={cn(
          "relative isolate -mx-4 -mt-2 overflow-hidden rounded-b-2xl px-4 py-8 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8",
        )}
      >
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(180deg, #4c1d95 -20%, rgba(10,10,10,0.92) 80%)",
          }}
        />
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-end">
          <div
            className="grid h-44 w-44 place-items-center rounded-2xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.7)] sm:h-52 sm:w-52"
            style={{
              background:
                "linear-gradient(135deg, #a78bfa 0%, #6366f1 50%, #1e1b4b 100%)",
            }}
          >
            <Heart className="h-20 w-20 fill-white text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/80">
              Playlist
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Liked Songs
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-muted-strong">
              Everything you&rsquo;ve hearted. Stored locally on this device.
            </p>
            <p className="mt-4 text-xs text-muted">
              {likedSongs.length} song{likedSongs.length === 1 ? "" : "s"}
              {likedSongs.length > 0 && (
                <>
                  <span aria-hidden> · </span>
                  {formatTime(total)} total
                </>
              )}
            </p>
          </div>
        </div>
      </header>

      {likedSongs.length === 0 ? (
        <EmptyState
          title="No liked songs yet"
          message="Tap the heart on any track to save it here."
        />
      ) : (
        <>
          <div className="flex items-center gap-4">
            <PlayCollectionButton queue={likedSongs} />
          </div>
          <div className="flex flex-col gap-1">
            <div className="grid grid-cols-[24px_1fr_auto_auto] gap-3 border-b border-border px-2 pb-2 text-[11px] uppercase tracking-wider text-muted sm:grid-cols-[24px_4fr_3fr_auto_minmax(50px,1fr)]">
              <span>#</span>
              <span>Title</span>
              <span className="hidden sm:block">Genre</span>
              <span aria-hidden />
              <span className="text-right">
                <Clock3 className="ml-auto h-4 w-4" aria-hidden />
              </span>
            </div>
            {likedSongs.map((song, i) => (
              <SongRow key={song.id} song={song} index={i} queue={likedSongs} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
