"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useFetch } from "@/hooks/use-fetch";
import { fetchTrack } from "@/lib/audius";
import { useCurrentSong, usePlayer } from "@/store/player-store";
import { localSongs } from "@/data/local-songs";
import { NowPlayingView } from "@/components/views/now-playing-view";

/**
 * Direct-access page for a single track. The id can be a local song id
 * (e.g. "cca-hymn") or an Audius track id. Loading + playing happen
 * automatically, then the standard now-playing chrome takes over.
 */
export function SongPage({ id }: { id: string }) {
  const playSong = usePlayer((s) => s.playSong);
  const currentSong = useCurrentSong();

  const localMatch = useMemo(
    () => localSongs.find((s) => s.id === id) ?? null,
    [id],
  );

  // If the song is local, the fetcher returns it immediately and we never
  // hit Audius. Otherwise we go to Audius for the metadata.
  const {
    data: song,
    loading,
    error,
  } = useFetch(
    async ({ signal }) => {
      if (localMatch) return localMatch;
      return fetchTrack(id, { signal });
    },
    [id],
  );

  useEffect(() => {
    if (!song) return;
    if (currentSong?.id === song.id) return;
    playSong(song);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song?.id]);

  if (loading && !song) {
    return (
      <div className="fixed inset-0 z-30 grid place-items-center bg-black text-foreground">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-pulse rounded-full bg-white/10" />
          <p className="text-sm text-muted">Loading track…</p>
        </div>
      </div>
    );
  }

  if (error || !song) {
    return (
      <div className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-black px-6 text-center text-foreground">
        <p className="font-display text-2xl font-semibold">Track not found</p>
        <p className="max-w-sm text-sm text-muted">
          No song matches the id{" "}
          <span className="font-mono text-foreground">&ldquo;{id}&rdquo;</span>.
        </p>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-medium text-black transition-colors hover:bg-white/90"
        >
          <ChevronLeft className="h-4 w-4" /> Back to home
        </Link>
      </div>
    );
  }

  return <NowPlayingView />;
}
