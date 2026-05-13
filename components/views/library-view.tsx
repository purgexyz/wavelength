"use client";

import Link from "next/link";
import { Heart, Library as LibraryIcon } from "lucide-react";
import { useFavorites } from "@/store/favorites-store";
import { playlists } from "@/data/playlists";
import { CoverArt } from "@/components/cards/cover-art";

/**
 * Mobile-first surface that mirrors the desktop sidebar's "Your library"
 * section. Lists the Liked Songs entry plus all genre playlists with
 * comfortable touch targets.
 */
export function LibraryView() {
  const likedCount = useFavorites((s) => s.likedSongs.length);

  return (
    <div className="fade-up flex flex-col gap-4">
      <header className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-surface-elevated text-foreground">
          <LibraryIcon className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Your library
          </h1>
          <p className="text-xs text-muted">
            {playlists.length + 1} item{playlists.length + 1 === 1 ? "" : "s"}
          </p>
        </div>
      </header>

      <ul className="flex flex-col gap-1.5">
        <li>
          <Link
            href="/liked"
            className="flex min-h-[64px] items-center gap-3 rounded-xl bg-surface p-2 transition-colors hover:bg-surface-hover active:bg-surface-hover"
          >
            <span
              aria-hidden
              className="grid h-14 w-14 shrink-0 place-items-center rounded-md"
              style={{
                background:
                  "linear-gradient(135deg, #a78bfa 0%, #6366f1 50%, #1e1b4b 100%)",
              }}
            >
              <Heart className="h-6 w-6 fill-white text-white" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                Liked Songs
              </p>
              <p className="truncate text-xs text-muted">
                Playlist · {likedCount} song{likedCount === 1 ? "" : "s"}
              </p>
            </div>
          </Link>
        </li>
        {playlists.map((p) => (
          <li key={p.id}>
            <Link
              href={`/playlist/${p.id}`}
              className="flex min-h-[64px] items-center gap-3 rounded-xl bg-surface p-2 transition-colors hover:bg-surface-hover active:bg-surface-hover"
            >
              <CoverArt
                colors={p.colors}
                seed={p.id}
                rounded="sm"
                className="h-14 w-14 shrink-0"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {p.title}
                </p>
                <p className="truncate text-xs text-muted">
                  Playlist · {p.genre}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
