import { Section } from "@/components/ui/section";
import { PlaylistCard } from "@/components/cards/playlist-card";
import { playlists } from "@/data/playlists";

export default function PlaylistIndexPage() {
  return (
    <div className="fade-up flex flex-col gap-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          Library
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">
          All playlists
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Each playlist is a live Audius trending feed scoped to a genre.
          Tap one to see the current tracks.
        </p>
      </header>
      <Section title="Genres">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {playlists.map((p) => (
            <PlaylistCard key={p.id} playlist={p} />
          ))}
        </div>
      </Section>
    </div>
  );
}
