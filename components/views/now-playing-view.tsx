"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  Link as LinkIcon,
  ListMusic,
  Mic2,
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
import { LyricsView } from "@/components/player/lyrics-view";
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
  const lyricsOpen = useUI((s) => s.lyricsOpen);
  const toggleLyrics = useUI((s) => s.toggleLyrics);
  const [copied, setCopied] = useState(false);

  const upNext =
    currentIndex >= 0 ? queue.slice(currentIndex + 1, currentIndex + 5) : [];

  const accent = song?.colors?.[0] ?? "#1db954";
  const accent2 = song?.colors?.[1] ?? "#7c3aed";

  const handleShare = async () => {
    if (!song || typeof window === "undefined") return;
    const url = `${window.location.origin}/song/${encodeURIComponent(song.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API can be blocked; fall back to a manual prompt.
      window.prompt("Copy this link", url);
    }
  };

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

      <header
        className="flex shrink-0 items-center justify-between gap-2 px-4 py-3 sm:px-5 sm:py-4"
        style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
      >
        <Link
          href="/"
          aria-label="Close now playing"
          title="Close"
          className="grid h-10 w-10 place-items-center rounded-full bg-black/40 text-foreground transition-colors hover:bg-black/60 active:bg-black/60"
        >
          <ChevronDown className="h-5 w-5" />
        </Link>
        <div className="hidden min-w-0 flex-1 text-center sm:block">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
            Now playing
          </p>
          <p className="truncate text-xs text-foreground">
            {song?.album ?? "—"}
          </p>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleShare}
            disabled={!song}
            aria-label="Copy song link"
            title={copied ? "Link copied" : "Copy link"}
            className={cn(
              "grid h-10 w-10 place-items-center rounded-full bg-black/40 text-foreground transition-colors hover:bg-black/60 active:bg-black/60 disabled:opacity-50",
              copied && "text-accent",
            )}
          >
            {copied ? (
              <Check className="h-5 w-5" />
            ) : (
              <LinkIcon className="h-5 w-5" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleLyrics}
            aria-pressed={lyricsOpen}
            aria-label={lyricsOpen ? "Hide lyrics" : "Show lyrics"}
            title={lyricsOpen ? "Hide lyrics" : "Show lyrics"}
            className={cn(
              "grid h-10 w-10 place-items-center rounded-full bg-black/40 text-foreground transition-colors hover:bg-black/60 active:bg-black/60",
              lyricsOpen && "text-accent",
            )}
          >
            <Mic2 className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={openQueue}
            aria-label="Open queue"
            title="Open queue"
            className="grid h-10 w-10 place-items-center rounded-full bg-black/40 text-foreground transition-colors hover:bg-black/60 active:bg-black/60"
          >
            <ListMusic className="h-5 w-5" />
          </button>
        </div>
      </header>

      {lyricsOpen ? (
        <LyricsLayout
          song={song}
          accent={accent}
          disabled={!song}
          isPlaying={isPlaying}
          togglePlay={togglePlay}
          next={next}
          previous={previous}
          shuffle={shuffle}
          repeat={repeat}
          toggleShuffle={toggleShuffle}
          cycleRepeat={cycleRepeat}
        />
      ) : (
        <div
          className="flex min-h-0 flex-1 items-start justify-center overflow-y-auto px-4 pb-6 sm:px-8 lg:items-center lg:px-12 lg:pb-10"
          style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
        >
          <div className="grid w-full max-w-[1200px] gap-6 lg:grid-cols-2 lg:items-center lg:gap-14">
            <section className="flex min-h-0 items-center justify-center lg:justify-end">
              <div
                className={cn(
                  "relative aspect-square w-full max-w-[min(46vh,360px)] transition-transform duration-500 lg:max-w-[min(62vh,460px)]",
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

            <section className="flex w-full max-w-[480px] flex-col gap-5 justify-self-center sm:gap-6 lg:justify-self-start">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h1 className="truncate font-display text-2xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                    {song?.title ?? "Pick a track"}
                  </h1>
                  <p className="mt-1.5 truncate text-sm text-muted-strong sm:mt-2 sm:text-base">
                    {song?.artist ?? "Tap any song or playlist to start"}
                  </p>
                </div>
                {song && <LikeButton song={song} size="lg" />}
              </div>

              <ProgressBar />

              <TransportControls
                disabled={!song}
                isPlaying={isPlaying}
                togglePlay={togglePlay}
                next={next}
                previous={previous}
                shuffle={shuffle}
                repeat={repeat}
                toggleShuffle={toggleShuffle}
                cycleRepeat={cycleRepeat}
              />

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
                          <p className="truncate text-xs text-muted">
                            {s.artist}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

type TransportProps = {
  disabled: boolean;
  isPlaying: boolean;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  shuffle: boolean;
  repeat: "off" | "all" | "one";
  toggleShuffle: () => void;
  cycleRepeat: () => void;
};

function TransportControls(p: TransportProps) {
  return (
    <div className="flex items-center justify-center gap-4 sm:gap-6">
      <button
        type="button"
        onClick={p.toggleShuffle}
        disabled={p.disabled}
        aria-label="Toggle shuffle"
        className={cn(
          "grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:text-foreground disabled:opacity-50",
          p.shuffle && "text-accent",
        )}
      >
        <Shuffle className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={p.previous}
        disabled={p.disabled}
        aria-label="Previous track"
        className="grid h-10 w-10 place-items-center rounded-full text-foreground transition-transform hover:scale-105 disabled:opacity-50"
      >
        <SkipBack className="h-6 w-6 fill-current" />
      </button>
      <button
        type="button"
        onClick={p.togglePlay}
        disabled={p.disabled}
        aria-label={p.isPlaying ? "Pause" : "Play"}
        className="grid h-16 w-16 place-items-center rounded-full bg-white text-black shadow-[0_12px_36px_-12px_rgba(255,255,255,0.5)] transition-transform hover:scale-105 disabled:opacity-50"
      >
        {p.isPlaying ? (
          <Pause className="h-7 w-7 fill-current" />
        ) : (
          <Play className="h-7 w-7 translate-x-[2px] fill-current" />
        )}
      </button>
      <button
        type="button"
        onClick={p.next}
        disabled={p.disabled}
        aria-label="Next track"
        className="grid h-10 w-10 place-items-center rounded-full text-foreground transition-transform hover:scale-105 disabled:opacity-50"
      >
        <SkipForward className="h-6 w-6 fill-current" />
      </button>
      <button
        type="button"
        onClick={p.cycleRepeat}
        disabled={p.disabled}
        aria-label="Cycle repeat mode"
        className={cn(
          "grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:text-foreground disabled:opacity-50",
          p.repeat !== "off" && "text-accent",
        )}
      >
        {p.repeat === "one" ? (
          <Repeat1 className="h-5 w-5" />
        ) : (
          <Repeat className="h-5 w-5" />
        )}
      </button>
    </div>
  );
}

type LyricsLayoutProps = TransportProps & {
  song: ReturnType<typeof useCurrentSong>;
  accent: string;
};

function LyricsLayout({
  song,
  accent,
  ...transport
}: LyricsLayoutProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 sm:px-8 lg:px-12">
      <div className="flex min-h-0 flex-1 justify-center">
        <LyricsView className="w-full max-w-[760px] px-2 sm:px-6" />
      </div>
      <div
        className="mx-auto flex w-full max-w-[920px] shrink-0 flex-col gap-3 pb-4 pt-2 sm:pb-10"
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 shrink-0 sm:h-14 sm:w-14">
            {song ? (
              <CoverArt
                colors={song.colors}
                seed={song.id}
                imageUrl={song.coverUrl}
                alt={song.title}
                rounded="sm"
                className="h-full w-full shadow-[0_8px_24px_-12px_rgba(0,0,0,0.7)]"
              />
            ) : (
              <div
                className="h-full w-full rounded-md"
                style={{ background: accent + "33" }}
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-semibold tracking-tight sm:text-lg">
              {song?.title ?? "Pick a track"}
            </p>
            <p className="truncate text-xs text-muted-strong sm:text-sm">
              {song?.artist ?? "—"}
            </p>
          </div>
          {song && <LikeButton song={song} size="sm" />}
        </div>
        <ProgressBar />
        <TransportControls {...transport} />
      </div>
    </div>
  );
}
