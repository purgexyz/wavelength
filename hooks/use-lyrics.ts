"use client";

import { fetchLyrics, type Lyrics } from "@/lib/lyrics";
import { useFetch, type FetchState } from "@/hooks/use-fetch";
import type { Song } from "@/types";

/**
 * Load lyrics for a song. Returns `data: null` when the song is missing
 * or LRCLIB has no match for it.
 */
export function useLyrics(song: Song | null): FetchState<Lyrics | null> {
  return useFetch<Lyrics | null>(
    async ({ signal }) => {
      if (!song) return null;
      return fetchLyrics(song, { signal });
    },
    [song?.id],
  );
}
