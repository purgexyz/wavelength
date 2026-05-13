"use client";

import Link from "next/link";
import {
  ChevronDown,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { useCurrentSong, usePlayer } from "@/store/player-store";
import { useUI } from "@/store/ui-store";
import { CoverArt } from "@/components/cards/cover-art";
import { ProgressBar } from "@/components/player/progress-bar";
import { VolumeSlider } from "@/components/player/volume-slider";
import { LikeButton } from "@/components/player/like-button";
import { cn } from "@/lib/utils";

export function NowPlayingView() {
  const song = useCurrentSong();
  const isPlaying = usePlayer((s) => s.isPlaying);
  const togglePlay = usePlayer((s) => s.togglePlay);
  const next = usePlayer((s) => s.next);
  const previous = usePlayer((s) => s.previous);
  const shuffle = usePlayer((s) => s.shuffle);
  const repeat = usePlayer((s) => s.repeat);
  const toggleShuffle = usePlayer((s) => s.toggleShuffle);
  const cycleRepeat = usePlayer((s) => s.cycleRepeat);
  const queue = usePlayer((s) => s.queue);
  const currentIndex = usePlayer((s) => s.currentIndex);
  const openQueue = useUI((s) => s.openQueue);

  const upNext =
    currentIndex >= 0 ? queue.slice(currentIndex + 1, currentIndex + 5) : [];

  const accent = song?.colors?.[0] ?? "#1db954";
  const accent2 = song?.colors?.[1] ?? "#7c3aed";

  return (
    <div className="fixed inset-0 z-30 flex flex-col overflow-hidden bg-black">
      {/* Animated halo + blurred cover backdrop. */}
      <div
        className="halo absolute inset-0 -z-10"
        style={{
          background: `radial-gradient(ellipse at 25% 20%, ${accent}55 0%, transparent 55%), radial-gradient(ellipse at 75% 80%, ${accent2}55 0%, transparent 55%), #0a0a0a`,
        }}
      />
      {song?.coverUrl && (
        <div
          className="absolute inset-0 -z-20 scale-110 opacity-40 blur-3xl"
          style={{
            backgroundImage: `url(${song.coverUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          aria-hidden
        />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/70 to-transparent" />

      <header className="flex shrink-0 items-center justify-between px-5 py-4">
        <Link
          href="/"
          aria-label="Close now playing"
          title="Close"
          className="grid h-9 w-9 place-items-center rounded-full bg-black/40 text-foreground transition-colors hover:bg-black/60"
        >
          <ChevronDown className="h-5 w-5" />
        </Link>
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
            Now playing
          </p>
          <p className="truncate text-xs text-foreground">
            {song?.album ?? "—"}
          </p>
        </div>
        <button
          type="button"
          onClick={openQueue}
          aria-label="Open queue"
          title="Open queue"
          className="grid h-9 w-9 place-items-center rounded-full bg-black/40 text-foreground transition-colors hover:bg-black/60"
        >
          <ListMusic className="h-5 w-5" />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 items-center justify-center px-4 pb-6 sm:px-8 lg:px-12 lg:pb-10">
        <div className="grid w-full max-w-[1200px] gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
          {/* Artwork column */}
          <section className="flex min-h-0 items-center justify-center lg:justify-end">
            <div
              className={cn(
                "relative aspect-square w-full max-w-[min(62vh,460px)] transition-transform duration-500",
                isPlaying ? "scale-100" : "scale-[0.96]",
              )}
            >
              {song ? (
                <CoverArt
                  colors={song.colors}
                  seed={song.id}
                  imageUrl={song.coverUrl}
                  alt={song.title}
                  rounded="lg"
                  className="h-full w-full shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)]"
                />
              ) : (
                <div
                  className="h-full w-full rounded-2xl"
                  style={{
                    background:
                      "linear-gradient(135deg, #1f1f1f 0%, #0c0c0c 100%)",
                  }}
                />
              )}
              {isPlaying && (
                <div
                  aria-hidden
                  className="halo pointer-events-none absolute -inset-6 -z-10 rounded-full blur-3xl"
                  style={{
                    background: `radial-gradient(ellipse, ${accent}55 0%, transparent 65%)`,
                  }}
                />
              )}
            </div>
          </section>

          {/* Detail column */}
          <section className="flex w-full max-w-[480px] flex-col gap-6 justify-self-center lg:justify-self-start">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h1 className="truncate font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                  {song?.title ?? "Pick a track"}
                </h1>
                <p className="mt-2 truncate text-base text-muted-strong">
                  {song?.artist ?? "Tap any song or playlist to start"}
                </p>
              </div>
              {song && <LikeButton song={song} size="lg" />}
            </div>

            <ProgressBar />

            <div className="flex items-center justify-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={toggleShuffle}
                disabled={!song}
                aria-label="Toggle shuffle"
                className={cn(
                  "grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:text-foreground disabled:opacity-50",
                  shuffle && "text-accent",
                )}
              >
                <Shuffle className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={previous}
                disabled={!song}
                aria-label="Previous track"
                className="grid h-10 w-10 place-items-center rounded-full text-foreground transition-transform hover:scale-105 disabled:opacity-50"
              >
                <SkipBack className="h-6 w-6 fill-current" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                disabled={!song}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="grid h-16 w-16 place-items-center rounded-full bg-white text-black shadow-[0_12px_36px_-12px_rgba(255,255,255,0.5)] transition-transform hover:scale-105 disabled:opacity-50"
              >
                {isPlaying ? (
                  <Pause className="h-7 w-7 fill-current" />
                ) : (
                  <Play className="h-7 w-7 translate-x-[2px] fill-current" />
                )}
              </button>
              <button
                type="button"
                onClick={next}
                disabled={!song}
                aria-label="Next track"
                className="grid h-10 w-10 place-items-center rounded-full text-foreground transition-transform hover:scale-105 disabled:opacity-50"
              >
                <SkipForward className="h-6 w-6 fill-current" />
              </button>
              <button
                type="button"
                onClick={cycleRepeat}
                disabled={!song}
                aria-label="Cycle repeat mode"
                className={cn(
                  "grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:text-foreground disabled:opacity-50",
                  repeat !== "off" && "text-accent",
                )}
              >
                {repeat === "one" ? (
                  <Repeat1 className="h-5 w-5" />
                ) : (
                  <Repeat className="h-5 w-5" />
                )}
              </button>
            </div>

            <div className="hidden justify-center sm:flex">
              <VolumeSlider />
            </div>

            {upNext.length > 0 && (
              <section className="flex flex-col gap-2 rounded-xl bg-black/40 p-4 backdrop-blur">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Up next
                  </p>
                  <button
                    type="button"
                    onClick={openQueue}
                    className="text-[11px] font-semibold text-muted hover:text-foreground"
                  >
                    Show queue
                  </button>
                </div>
                <ul className="flex flex-col gap-1">
                  {upNext.map((s, i) => (
                    <li
                      key={`${s.id}-${i}`}
                      className="flex items-center gap-3 rounded-md px-1 py-1.5"
                    >
                      <CoverArt
                        colors={s.colors}
                        seed={s.id}
                        imageUrl={s.coverUrl}
                        alt={s.title}
                        rounded="sm"
                        className="h-9 w-9 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {s.title}
                        </p>
                        <p className="truncate text-xs text-muted">{s.artist}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
