"use client";

import { forwardRef, useEffect, useMemo, useRef } from "react";
import { Mic2 } from "lucide-react";
import { useCurrentSong, usePlayer } from "@/store/player-store";
import { useLyrics } from "@/hooks/use-lyrics";
import { activeLineIndex, cleanForLyrics } from "@/lib/lyrics";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
};

export function LyricsView({ className }: Props) {
  const song = useCurrentSong();
  const currentTime = usePlayer((s) => s.currentTime);
  const seek = usePlayer((s) => s.seek);
  const { data: lyrics, loading, error } = useLyrics(song);

  const synced = lyrics?.synced ?? null;
  const plain = lyrics?.plain ?? null;
  const instrumental = lyrics?.instrumental ?? false;

  const activeIdx = useMemo(
    () => (synced ? activeLineIndex(synced, currentTime) : -1),
    [synced, currentTime],
  );

  const lineRefs = useRef<Array<HTMLLIElement | null>>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastScrolledIdx = useRef<number>(-2);

  useEffect(() => {
    if (!synced) return;
    if (activeIdx === lastScrolledIdx.current) return;
    const node = lineRefs.current[activeIdx];
    const container = containerRef.current;
    if (!node || !container) return;

    // Center the active line within its scroll container.
    const containerRect = container.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    const offset =
      nodeRect.top -
      containerRect.top -
      containerRect.height / 2 +
      nodeRect.height / 2;
    container.scrollBy({ top: offset, behavior: "smooth" });
    lastScrolledIdx.current = activeIdx;
  }, [activeIdx, synced]);

  useEffect(() => {
    lastScrolledIdx.current = -2;
    lineRefs.current = [];
    const c = containerRef.current;
    if (c) c.scrollTop = 0;
  }, [song?.id]);

  if (!song) {
    return (
      <Shell className={className}>
        <Empty>Play a song to see lyrics.</Empty>
      </Shell>
    );
  }

  if (loading && !lyrics) {
    return (
      <Shell className={className}>
        <div className="flex flex-col gap-3" aria-busy>
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-6 animate-pulse rounded bg-white/5"
              style={{ width: `${60 + ((i * 17) % 35)}%` }}
            />
          ))}
        </div>
      </Shell>
    );
  }

  if (error) {
    return (
      <Shell className={className}>
        <Empty>
          Couldn&rsquo;t load lyrics right now.
          <br />
          Check your connection and try again.
        </Empty>
      </Shell>
    );
  }

  if (!lyrics || (!synced && !plain && !instrumental)) {
    const probed = cleanForLyrics(song.title, song.artist);
    return (
      <Shell className={className}>
        <Empty>
          No lyrics found for{" "}
          <span className="text-foreground">&ldquo;{probed.title}&rdquo;</span>
          {probed.artist && (
            <>
              {" by "}
              <span className="text-foreground">{probed.artist}</span>
            </>
          )}
          .
          <br />
          Lyrics come from the LRCLIB community library, which doesn&rsquo;t
          cover every track.
        </Empty>
      </Shell>
    );
  }

  if (instrumental) {
    return (
      <Shell className={className}>
        <Empty>
          <span className="font-display text-2xl text-foreground">
            ♪ Instrumental ♪
          </span>
          <br />
          No vocals on this track.
        </Empty>
      </Shell>
    );
  }

  if (synced && synced.length > 0) {
    return (
      <Shell ref={containerRef} className={className} scrollable>
        <ol className="flex flex-col gap-3 pb-[40vh] pt-[20vh]">
          {synced.map((line, i) => {
            const isActive = i === activeIdx;
            const isPast = i < activeIdx;
            return (
              <li
                key={`${i}-${line.time}`}
                ref={(el) => {
                  lineRefs.current[i] = el;
                }}
              >
                <button
                  type="button"
                  onClick={() => seek(line.time)}
                  className={cn(
                    "block w-full text-left font-display text-2xl font-bold leading-snug tracking-tight transition-colors duration-300 sm:text-[28px]",
                    isActive
                      ? "text-white"
                      : isPast
                        ? "text-white/30 hover:text-white/60"
                        : "text-white/40 hover:text-white/70",
                  )}
                >
                  {line.text || "♪"}
                </button>
              </li>
            );
          })}
        </ol>
        <Attribution />
      </Shell>
    );
  }

  return (
    <Shell ref={containerRef} className={className} scrollable>
      <div className="whitespace-pre-line font-display text-xl leading-relaxed text-foreground/85 sm:text-2xl">
        {plain}
      </div>
      <Attribution />
    </Shell>
  );
}

type ShellProps = {
  children: React.ReactNode;
  className?: string;
  scrollable?: boolean;
};

const Shell = forwardRef<HTMLDivElement, ShellProps>(function Shell(
  { children, className, scrollable },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        "relative h-full w-full",
        scrollable ? "overflow-y-auto" : "",
        className,
      )}
    >
      {children}
    </div>
  );
});

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-2 text-center text-sm text-muted">
      <Mic2 className="mb-1 h-6 w-6 text-muted/70" aria-hidden />
      <p className="leading-relaxed">{children}</p>
    </div>
  );
}

function Attribution() {
  return (
    <p className="mt-8 text-[11px] uppercase tracking-wider text-muted/60">
      Lyrics via{" "}
      <a
        href="https://lrclib.net"
        target="_blank"
        rel="noreferrer"
        className="underline-offset-4 hover:text-muted hover:underline"
      >
        LRCLIB
      </a>
    </p>
  );
}
