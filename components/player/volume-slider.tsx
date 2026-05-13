"use client";

import { Volume, Volume1, Volume2, VolumeX } from "lucide-react";
import { usePlayer } from "@/store/player-store";

export function VolumeSlider() {
  const volume = usePlayer((s) => s.volume);
  const muted = usePlayer((s) => s.muted);
  const setVolume = usePlayer((s) => s.setVolume);
  const toggleMute = usePlayer((s) => s.toggleMute);

  const effective = muted ? 0 : volume;
  const Icon =
    effective === 0
      ? VolumeX
      : effective < 0.34
        ? Volume
        : effective < 0.67
          ? Volume1
          : Volume2;

  return (
    <div className="flex w-32 items-center gap-2 text-muted">
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Unmute" : "Mute"}
        className="grid h-7 w-7 place-items-center rounded-full text-muted-strong transition-colors hover:text-foreground"
      >
        <Icon className="h-4 w-4" />
      </button>
      <input
        type="range"
        className="slider flex-1"
        min={0}
        max={1}
        step={0.01}
        value={effective}
        onChange={(e) => setVolume(Number(e.target.value))}
        aria-label="Volume"
        style={{ ["--progress" as string]: `${effective * 100}%` }}
      />
    </div>
  );
}
