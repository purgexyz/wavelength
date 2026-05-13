"use client";

import { Clock3 } from "lucide-react";
import { CollectionHeader } from "@/components/layout/collection-header";
import { PlayCollectionButton } from "@/components/player/play-collection-button";
import { SongRow } from "@/components/cards/song-row";
import { RowsSkeleton } from "@/components/ui/skeletons";
import { ErrorState, EmptyState } from "@/components/ui/error-state";
import { useFetch } from "@/hooks/use-fetch";
import { fetchTrending } from "@/lib/audius";
import type { Playlist } from "@/types";

type PlaylistViewProps = {
  playlist: Playlist;
};

export function PlaylistView({ playlist }: PlaylistViewProps) {
  const { data, loading, error } = useFetch(
    ({ signal }) =>
      fetchTrending({ genre: playlist.genre, limit: 25, signal }),
    [playlist.id, playlist.genre],
  );

  const queue = data ?? [];
  const total = queue.reduce((acc, s) => acc + s.duration, 0);

  return (
    <div className="fade-up flex flex-col gap-6">
      <CollectionHeader
        kind="Playlist"
        title={playlist.title}
        subtitle={playlist.description}
        meta={`Live · ${playlist.genre}`}
        cover={playlist.colors}
        seed={playlist.id}
        totalCount={loading ? undefined : queue.length}
        totalSeconds={loading ? undefined : total}
      />

      <div className="flex items-center gap-4">
        <PlayCollectionButton queue={queue} loading={loading} disabled={!!error || queue.length === 0} />
      </div>

      {error && !loading && (
        <ErrorState
          title="Couldn't load this playlist"
          message={error.message}
        />
      )}

      {loading && <RowsSkeleton count={8} />}

      {!loading && !error && queue.length === 0 && (
        <EmptyState
          title="No tracks right now"
          message="Audius trending didn't return anything for this genre. Try another playlist."
        />
      )}

      {!loading && !error && queue.length > 0 && (
        <div className="flex flex-col gap-1">
          <div className="grid grid-cols-[24px_1fr_auto] gap-3 border-b border-border px-2 pb-2 text-[11px] uppercase tracking-wider text-muted sm:grid-cols-[24px_4fr_3fr_minmax(60px,1fr)]">
            <span>#</span>
            <span>Title</span>
            <span className="hidden sm:block">Genre</span>
            <span className="text-right">
              <Clock3 className="ml-auto h-4 w-4" aria-hidden />
            </span>
          </div>
          {queue.map((song, i) => (
            <SongRow key={song.id} song={song} index={i} queue={queue} />
          ))}
        </div>
      )}
    </div>
  );
}
