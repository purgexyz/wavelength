"use client";

import { Section } from "@/components/ui/section";
import { SongCard } from "@/components/cards/song-card";
import { PlaylistCard } from "@/components/cards/playlist-card";
import { CardGridSkeleton } from "@/components/ui/skeletons";
import { ErrorState } from "@/components/ui/error-state";
import { useFetch } from "@/hooks/use-fetch";
import { fetchMainstreamPicks, fetchUnderground } from "@/lib/audius";
import { playlists } from "@/data/playlists";
import { localSongs } from "@/data/local-songs";

function useGreeting() {
  const hour = new Date().getHours();
  return hour < 5
    ? "Late night"
    : hour < 12
      ? "Good morning"
      : hour < 18
        ? "Good afternoon"
        : "Good evening";
}

export function HomeView() {
  const greeting = useGreeting();
  const trending = useFetch(
    ({ signal }) => fetchMainstreamPicks({ limit: 18, signal }),
    [],
  );
  const underground = useFetch(
    ({ signal }) => fetchUnderground({ limit: 12, signal }),
    [],
  );

  return (
    <div className="fade-up flex flex-col gap-10">
      <header className="relative isolate overflow-hidden rounded-2xl p-8 sm:p-10">
        <div
          className="halo absolute inset-0 -z-10 opacity-60 blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse at 20% 30%, #1db95455 0%, transparent 55%), radial-gradient(ellipse at 80% 70%, #7c3aed55 0%, transparent 50%)",
          }}
        />
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          {greeting}
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Find your sound.
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Live music streaming from the Audius network. Fully client-side, no
          accounts, no backend.
        </p>
      </header>

      <Section title="Local releases" subtitle="Hosted right here in /public">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {localSongs.map((song) => (
            <SongCard key={song.id} song={song} queue={localSongs} />
          ))}
        </div>
      </Section>

      <Section title="Popular picks" subtitle="Mainstream artists, uploaded to Audius">
        {trending.loading && <CardGridSkeleton count={6} />}
        {trending.error && !trending.loading && (
          <ErrorState
            title="Couldn't load picks"
            message={trending.error.message}
          />
        )}
        {trending.data && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {trending.data.slice(0, 18).map((song) => (
              <SongCard
                key={song.id}
                song={song}
                queue={trending.data ?? undefined}
              />
            ))}
          </div>
        )}
      </Section>

      <Section title="Made for you" subtitle="Genre playlists, freshly fetched">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {playlists.map((p) => (
            <PlaylistCard key={p.id} playlist={p} />
          ))}
        </div>
      </Section>

      <Section title="Underground trending" subtitle="The deeper cuts on Audius">
        {underground.loading && <CardGridSkeleton count={6} />}
        {underground.error && !underground.loading && (
          <ErrorState
            title="Couldn't load underground"
            message={underground.error.message}
          />
        )}
        {underground.data && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {underground.data.slice(0, 12).map((song) => (
              <SongCard
                key={song.id}
                song={song}
                queue={underground.data ?? undefined}
              />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
