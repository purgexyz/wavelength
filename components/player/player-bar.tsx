"use client";

import Link from "next/link";
import {
  ListMusic,
  Maximize2,
  Mic2,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { useCurrentSong, usePlayer } from "@/store/player-store";
import { useUI } from "@/store/ui-store";
import { PlayButton } from "@/components/player/play-button";
import { ProgressBar } from "@/components/player/progress-bar";
import { VolumeSlider } from "@/components/player/volume-slider";
import { SongInfo } from "@/components/player/song-info";
import { LikeButton } from "@/components/player/like-button";
import { LyricsTicker } from "@/components/player/lyrics-ticker";
import { cn } from "@/lib/utils";

export function PlayerBar() {
  const isPlaying = usePlayer((s) => s.isPlaying);
  const currentIndex = usePlayer((s) => s.currentIndex);
  const togglePlay = usePlayer((s) => s.togglePlay);
  const next = usePlayer((s) => s.next);
  const previous = usePlayer((s) => s.previous);
  const shuffle = usePlayer((s) => s.shuffle);
  const repeat = usePlayer((s) => s.repeat);
  const toggleShuffle = usePlayer((s) => s.toggleShuffle);
  const cycleRepeat = usePlayer((s) => s.cycleRepeat);
  const toggleQueue = useUI((s) => s.toggleQueue);
  const queueOpen = useUI((s) => s.queueOpen);
  const openLyrics = useUI((s) => s.openLyrics);
  const currentSong = useCurrentSong();

  const hasSong = currentIndex >= 0;

  return (
    <footer className="shrink-0 border-t border-border bg-black px-3 py-2 sm:px-4 sm:py-3">
      <div className="grid grid-cols-3 items-center gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex min-w-0 items-center gap-3">
            <SongInfo />
            {currentSong && (
              <LikeButton
                song={currentSong}
                size="sm"
                bare
                className="shrink-0"
              />
            )}
          </div>
          {currentSong && <LyricsTicker className="hidden pl-[68px] sm:block" />}
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleShuffle}
              disabled={!hasSong}
              aria-label="Toggle shuffle"
              className={cn(
                "hidden h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:text-foreground disabled:opacity-50 sm:grid",
                shuffle && "text-accent",
              )}
            >
              <Shuffle className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={previous}
              disabled={!hasSong}
              aria-label="Previous track"
              className="grid h-8 w-8 place-items-center rounded-full text-muted-strong transition-colors hover:text-foreground disabled:opacity-50"
            >
              <SkipBack className="h-5 w-5 fill-current" />
            </button>
            <PlayButton
              playing={isPlaying}
              onToggle={togglePlay}
              filled={false}
              size="sm"
            />
            <button
              type="button"
              onClick={next}
              disabled={!hasSong}
              aria-label="Next track"
              className="grid h-8 w-8 place-items-center rounded-full text-muted-strong transition-colors hover:text-foreground disabled:opacity-50"
            >
              <SkipForward className="h-5 w-5 fill-current" />
            </button>
            <button
              type="button"
              onClick={cycleRepeat}
              disabled={!hasSong}
              aria-label="Cycle repeat mode"
              className={cn(
                "hidden h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:text-foreground disabled:opacity-50 sm:grid",
                repeat !== "off" && "text-accent",
              )}
            >
              {repeat === "one" ? (
                <Repeat1 className="h-4 w-4" />
              ) : (
                <Repeat className="h-4 w-4" />
              )}
            </button>
          </div>
          <div className="hidden w-full max-w-[600px] sm:block">
            <ProgressBar />
          </div>
        </div>

        <div className="hidden items-center justify-end gap-2 sm:flex">
          <Link
            href="/now-playing"
            onClick={openLyrics}
            aria-label="Open lyrics"
            title="Lyrics"
            className={cn(
              "grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-hover hover:text-foreground",
              !hasSong && "pointer-events-none opacity-50",
            )}
          >
            <Mic2 className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={toggleQueue}
            aria-label={queueOpen ? "Close queue" : "Open queue"}
            aria-pressed={queueOpen}
            title="Queue"
            className={cn(
              "grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-hover hover:text-foreground",
              queueOpen && "text-accent",
            )}
          >
            <ListMusic className="h-4 w-4" />
          </button>
          <Link
            href="/now-playing"
            aria-label="Open fullscreen player"
            title="Fullscreen"
            className={cn(
              "grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-hover hover:text-foreground",
              !hasSong && "pointer-events-none opacity-50",
            )}
          >
            <Maximize2 className="h-4 w-4" />
          </Link>
          <VolumeSlider />
        </div>
      </div>

      <div className="mt-2 sm:hidden">
        <ProgressBar />
      </div>
    </footer>
  );
}
