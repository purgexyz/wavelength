"use client";

import { useEffect, useRef, useState } from "react";
import { GripVertical, ListPlus, Trash2, X } from "lucide-react";
import { useCurrentSong, usePlayer } from "@/store/player-store";
import { useUI } from "@/store/ui-store";
import { CoverArt } from "@/components/cards/cover-art";
import { Equalizer } from "@/components/ui/equalizer";
import { LikeButton } from "@/components/player/like-button";
import { cn, formatTime } from "@/lib/utils";
import type { Song } from "@/types";

export function QueuePanel() {
  const open = useUI((s) => s.queueOpen);
  const close = useUI((s) => s.closeQueue);

  // Lock body scroll on mobile when open.
  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  // Esc to close.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <>
      <button
        type="button"
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
        onClick={close}
        className={cn(
          "fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-200",
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0",
        )}
        aria-label="Close queue"
      />
      <aside
        role="dialog"
        aria-label="Queue"
        aria-hidden={!open}
        className={cn(
          "fixed z-50 flex flex-col border-border bg-[#0f0f0f] shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.6)] transition-transform duration-300 ease-out",
          // Mobile: bottom sheet
          "inset-x-0 bottom-0 max-h-[85vh] rounded-t-2xl border-t",
          // Desktop: right slide-over
          "md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[400px] md:rounded-none md:border-l md:border-t-0",
          open
            ? "translate-y-0 md:translate-x-0"
            : "translate-y-full md:translate-y-0 md:translate-x-full",
        )}
      >
        <QueueContents />
      </aside>
    </>
  );
}

function QueueContents() {
  const queue = usePlayer((s) => s.queue);
  const currentIndex = usePlayer((s) => s.currentIndex);
  const history = usePlayer((s) => s.history);
  const clearQueue = usePlayer((s) => s.clearQueue);
  const clearHistory = usePlayer((s) => s.clearHistory);
  const close = useUI((s) => s.closeQueue);

  const current = useCurrentSong();
  const upNext = currentIndex >= 0 ? queue.slice(currentIndex + 1) : queue;
  const upNextOffset = currentIndex >= 0 ? currentIndex + 1 : 0;

  return (
    <>
      <header className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Queue
          </h2>
          <p className="text-xs text-muted">
            {queue.length === 0
              ? "Nothing queued"
              : `${queue.length} song${queue.length === 1 ? "" : "s"}`}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {queue.length > 0 && (
            <button
              type="button"
              onClick={clearQueue}
              title="Clear queue"
              className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
              aria-label="Clear queue"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={close}
            aria-label="Close queue"
            className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div
        className="flex-1 overflow-y-auto p-3"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        {current && (
          <section className="mb-4">
            <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
              Now playing
            </p>
            <QueueRow song={current} index={currentIndex} isCurrent />
          </section>
        )}

        <section className="mb-4">
          <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Up next
            {upNext.length > 0 && (
              <span className="ml-1 text-muted/70">· {upNext.length}</span>
            )}
          </p>
          {upNext.length === 0 ? (
            <EmptyHint icon="next" />
          ) : (
            <ReorderableList offset={upNextOffset} songs={upNext} />
          )}
        </section>

        <section>
          <div className="flex items-center justify-between px-1 pb-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Recently played
              {history.length > 0 && (
                <span className="ml-1 text-muted/70">· {history.length}</span>
              )}
            </p>
            {history.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                className="text-[11px] font-medium text-muted underline-offset-4 hover:text-foreground hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <EmptyHint icon="history" />
          ) : (
            <ul className="flex flex-col gap-1">
              {history.map((song) => (
                <HistoryRow key={`${song.id}-${history.indexOf(song)}`} song={song} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function EmptyHint({ icon }: { icon: "next" | "history" }) {
  return (
    <div className="flex items-center gap-3 rounded-md bg-surface-elevated/50 p-3 text-xs text-muted">
      {icon === "next" ? (
        <ListPlus className="h-4 w-4 shrink-0" />
      ) : (
        <Trash2 className="h-4 w-4 shrink-0 opacity-0" aria-hidden />
      )}
      <span>
        {icon === "next"
          ? "Nothing up next. Add songs from anywhere with the heart, or use Play next."
          : "Songs you've heard recently will show up here."}
      </span>
    </div>
  );
}

type ReorderableListProps = {
  songs: Song[];
  /** Index of the first item in this list within the global queue. */
  offset: number;
};

function ReorderableList({ songs, offset }: ReorderableListProps) {
  const moveQueueItem = usePlayer((s) => s.moveQueueItem);
  const [dragLocal, setDragLocal] = useState<number | null>(null);
  const [dropLocal, setDropLocal] = useState<number | null>(null);

  return (
    <ul className="flex flex-col gap-1">
      {songs.map((song, i) => {
        const showIndicatorAbove = dropLocal === i && dragLocal !== null;
        return (
          <li
            key={`${song.id}-${offset + i}`}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", String(i));
              setDragLocal(i);
            }}
            onDragEnter={(e) => {
              e.preventDefault();
              setDropLocal(i);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
            }}
            onDragLeave={() => {
              setDropLocal((curr) => (curr === i ? null : curr));
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragLocal === null || dragLocal === i) {
                setDragLocal(null);
                setDropLocal(null);
                return;
              }
              moveQueueItem(offset + dragLocal, offset + i);
              setDragLocal(null);
              setDropLocal(null);
            }}
            onDragEnd={() => {
              setDragLocal(null);
              setDropLocal(null);
            }}
            className={cn(
              "relative",
              dragLocal === i && "opacity-40",
            )}
          >
            {showIndicatorAbove && (
              <span className="absolute inset-x-0 -top-0.5 h-0.5 rounded-full bg-accent" />
            )}
            <QueueRow song={song} index={offset + i} draggable />
          </li>
        );
      })}
    </ul>
  );
}

type QueueRowProps = {
  song: Song;
  /** Index of this song in the global queue. */
  index: number;
  isCurrent?: boolean;
  draggable?: boolean;
};

function QueueRow({ song, index, isCurrent, draggable }: QueueRowProps) {
  const playSong = usePlayer((s) => s.playSong);
  const togglePlay = usePlayer((s) => s.togglePlay);
  const removeFromQueue = usePlayer((s) => s.removeFromQueue);
  const isPlaying = usePlayer((s) => s.isPlaying);
  const queue = usePlayer((s) => s.queue);

  const rowRef = useRef<HTMLDivElement | null>(null);

  const onActivate = () => {
    if (isCurrent) {
      togglePlay();
      return;
    }
    playSong(song, queue);
  };

  return (
    <div
      ref={rowRef}
      className={cn(
        "group/queue-row relative grid grid-cols-[auto_1fr_auto] items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-surface-hover",
        isCurrent && "bg-surface-hover/70",
      )}
    >
      {draggable ? (
        <span
          aria-hidden
          className="grid h-8 w-5 cursor-grab place-items-center text-muted opacity-0 transition-opacity group-hover/queue-row:opacity-100 active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4" />
        </span>
      ) : (
        <CoverArt
          colors={song.colors}
          seed={song.id}
          imageUrl={song.coverUrl}
          alt={song.title}
          rounded="sm"
          className="h-10 w-10 shrink-0"
        />
      )}

      <button
        type="button"
        onClick={onActivate}
        className="flex min-w-0 items-center gap-3 text-left"
        aria-label={isCurrent ? `Pause ${song.title}` : `Play ${song.title}`}
      >
        {draggable && (
          <CoverArt
            colors={song.colors}
            seed={song.id}
            imageUrl={song.coverUrl}
            alt={song.title}
            rounded="sm"
            className="h-10 w-10 shrink-0"
          />
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p
              className={cn(
                "truncate text-sm font-medium",
                isCurrent ? "text-accent" : "text-foreground",
              )}
            >
              {song.title}
            </p>
            {isCurrent && isPlaying && <Equalizer className="shrink-0" />}
          </div>
          <p className="truncate text-xs text-muted">
            {song.artist} · {formatTime(song.duration)}
          </p>
        </div>
      </button>

      <div className="flex items-center gap-1 transition-opacity md:opacity-0 md:group-hover/queue-row:opacity-100 md:focus-within:opacity-100">
        <LikeButton song={song} size="sm" bare />
        {!isCurrent && (
          <button
            type="button"
            onClick={() => removeFromQueue(song.id)}
            aria-label={`Remove ${song.title} from queue`}
            title="Remove from queue"
            className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {/* Static index for the screen reader, hidden visually. */}
      <span className="sr-only">Position {index + 1}</span>
    </div>
  );
}

function HistoryRow({ song }: { song: Song }) {
  const playNext = usePlayer((s) => s.playNext);
  const addToQueue = usePlayer((s) => s.addToQueue);
  const playSong = usePlayer((s) => s.playSong);
  const queue = usePlayer((s) => s.queue);

  return (
    <li className="group/history-row relative grid grid-cols-[auto_1fr_auto] items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-surface-hover">
      <CoverArt
        colors={song.colors}
        seed={song.id}
        imageUrl={song.coverUrl}
        alt={song.title}
        rounded="sm"
        className="h-10 w-10 shrink-0"
      />
      <button
        type="button"
        onClick={() => playSong(song, queue.length ? queue : [song])}
        className="min-w-0 text-left"
        aria-label={`Play ${song.title}`}
      >
        <p className="truncate text-sm font-medium text-foreground">
          {song.title}
        </p>
        <p className="truncate text-xs text-muted">
          {song.artist} · {formatTime(song.duration)}
        </p>
      </button>
      <div className="flex items-center gap-1 transition-opacity md:opacity-0 md:group-hover/history-row:opacity-100 md:focus-within:opacity-100">
        <button
          type="button"
          onClick={() => playNext(song)}
          title="Play next"
          aria-label={`Play ${song.title} next`}
          className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          <ListPlus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => addToQueue(song)}
          title="Add to queue"
          aria-label={`Add ${song.title} to queue`}
          className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          <span className="text-sm font-bold leading-none">+</span>
        </button>
      </div>
    </li>
  );
}
