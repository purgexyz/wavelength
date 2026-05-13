"use client";

import { useState } from "react";
import { ChevronDown, Search as SearchIcon, Loader2 } from "lucide-react";
import Link from "next/link";
import { Section } from "@/components/ui/section";
import { SongRow } from "@/components/cards/song-row";
import { PlaylistCard } from "@/components/cards/playlist-card";
import { RowsSkeleton } from "@/components/ui/skeletons";
import { ErrorState, EmptyState } from "@/components/ui/error-state";
import { useDebouncedFetch } from "@/hooks/use-fetch";
import { searchTracks } from "@/lib/audius";
import { playlists } from "@/data/playlists";
import type { Song } from "@/types";

const PAGE_SIZE = 10;
const MAX_FETCH = 40;

export default function SearchPage() {
  const [q, setQ] = useState("");
  const trimmed = q.trim();

  const results = useDebouncedFetch(
    ({ signal }) =>
      trimmed
        ? searchTracks(trimmed, { limit: MAX_FETCH, signal })
        : Promise.resolve([]),
    [trimmed],
    250,
  );

  const showResults = !!trimmed;
  const songs = results.data ?? [];

  return (
    <div className="fade-up flex flex-col gap-8">
      <div className="relative max-w-xl">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="What do you want to listen to?"
          aria-label="Search"
          className="w-full rounded-full border border-transparent bg-white py-3 pl-12 pr-12 text-base text-black placeholder:text-zinc-500 outline-none transition-colors focus:border-accent sm:text-sm"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
        />
        {showResults && results.loading && (
          <Loader2
            className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin text-muted"
            aria-hidden
          />
        )}
      </div>

      {!showResults && (
        <Section title="Browse all" subtitle="Genre playlists, live from Audius">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {playlists.map((p) => (
              <PlaylistCard key={p.id} playlist={p} />
            ))}
          </div>
          <div className="mt-2 text-xs text-muted">
            Looking for something specific? Try typing an artist or song name
            above. Or <Link href="/" className="underline hover:text-foreground">browse the home feed</Link>.
          </div>
        </Section>
      )}

      {showResults && results.loading && songs.length === 0 && (
        <Section title="Searching…">
          <RowsSkeleton count={5} />
        </Section>
      )}

      {showResults && results.error && (
        <ErrorState title="Search failed" message={results.error.message} />
      )}

      {showResults && !results.loading && !results.error && songs.length === 0 && (
        <EmptyState
          title={`No results for "${q}"`}
          message="Try a different artist, song title, or playlist."
        />
      )}

      {songs.length > 0 && (
        // `key={trimmed}` resets the pagination state whenever the query changes.
        <SearchResults key={trimmed} songs={songs} />
      )}
    </div>
  );
}

function SearchResults({ songs }: { songs: Song[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const visible = songs.slice(0, visibleCount);
  const remaining = songs.length - visible.length;

  return (
    <Section title="Songs" subtitle={`${songs.length} match${songs.length === 1 ? "" : "es"}`}>
      <div className="flex flex-col">
        {visible.map((song, i) => (
          <SongRow key={song.id} song={song} index={i} queue={songs} />
        ))}
      </div>
      {remaining > 0 && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() =>
              setVisibleCount((n) => Math.min(songs.length, n + PAGE_SIZE))
            }
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white/[0.04] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-foreground transition-colors hover:bg-white/[0.08]"
          >
            <ChevronDown className="h-3.5 w-3.5" />
            Show {Math.min(PAGE_SIZE, remaining)} more
          </button>
        </div>
      )}
    </Section>
  );
}
