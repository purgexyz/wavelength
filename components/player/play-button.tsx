"use client";

import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

type PlayButtonProps = {
  playing: boolean;
  onToggle: () => void;
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Inverts to a dark icon on a green pill. */
  filled?: boolean;
  label?: string;
};

export function PlayButton({
  playing,
  onToggle,
  size = "md",
  className,
  filled = true,
  label,
}: PlayButtonProps) {
  const dims =
    size === "lg"
      ? "h-14 w-14"
      : size === "sm"
        ? "h-8 w-8"
        : "h-10 w-10";
  const icon = size === "lg" ? "h-6 w-6" : size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-label={label ?? (playing ? "Pause" : "Play")}
      className={cn(
        "grid place-items-center rounded-full transition-all duration-150",
        filled
          ? "bg-accent text-black shadow-[0_8px_24px_-12px_rgba(29,185,84,0.7)] hover:scale-[1.04] hover:bg-accent-hover active:scale-95"
          : "bg-white text-black hover:scale-[1.04] active:scale-95",
        dims,
        className,
      )}
    >
      {playing ? (
        <Pause className={cn(icon, "fill-current")} />
      ) : (
        <Play className={cn(icon, "translate-x-[1px] fill-current")} />
      )}
    </button>
  );
}
