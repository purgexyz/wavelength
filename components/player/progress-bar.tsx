"use client";

import { usePlayer } from "@/store/player-store";
import { formatTime } from "@/lib/utils";

type Props = {
  /** Hide the timestamps and shrink to a single thin slider. */
  compact?: boolean;
};

export function ProgressBar({ compact = false }: Props) {
  const currentTime = usePlayer((s) => s.currentTime);
  const duration = usePlayer((s) => s.duration);
  const seek = usePlayer((s) => s.seek);

  const safeDuration = duration > 0 ? duration : 0;
  const progress =
    safeDuration > 0 ? Math.min(100, (currentTime / safeDuration) * 100) : 0;

  if (compact) {
    return (
      <input
        type="range"
        className="slider w-full"
        min={0}
        max={safeDuration || 1}
        step={0.1}
        value={currentTime}
        onChange={(e) => seek(Number(e.target.value))}
        aria-label="Seek"
        style={{ ["--progress" as string]: `${progress}%` }}
      />
    );
  }

  return (
    <div className="flex w-full items-center gap-2 text-[11px] tabular-nums text-muted">
      <span className="w-10 text-right">{formatTime(currentTime)}</span>
      <input
        type="range"
        className="slider flex-1"
        min={0}
        max={safeDuration || 1}
        step={0.1}
        value={currentTime}
        onChange={(e) => seek(Number(e.target.value))}
        aria-label="Seek"
        style={{ ["--progress" as string]: `${progress}%` }}
      />
      <span className="w-10">{formatTime(safeDuration)}</span>
    </div>
  );
}
