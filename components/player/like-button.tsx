"use client";

import { Heart } from "lucide-react";
import { useFavorites, useIsLiked } from "@/store/favorites-store";
import type { Song } from "@/types";
import { cn } from "@/lib/utils";

type LikeButtonProps = {
  song: Song;
  size?: "sm" | "md" | "lg";
  /** If true, render only the icon (no surrounding pill) for inline use. */
  bare?: boolean;
  className?: string;
};

export function LikeButton({
  song,
  size = "md",
  bare,
  className,
}: LikeButtonProps) {
  const liked = useIsLiked(song.id);
  const toggleLike = useFavorites((s) => s.toggleLike);

  const dims =
    size === "lg" ? "h-10 w-10" : size === "sm" ? "h-7 w-7" : "h-8 w-8";
  const icon =
    size === "lg" ? "h-5 w-5" : size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        toggleLike(song);
      }}
      aria-pressed={liked}
      aria-label={liked ? `Remove ${song.title} from liked songs` : `Like ${song.title}`}
      title={liked ? "Remove from liked" : "Save to liked"}
      className={cn(
        "grid place-items-center rounded-full transition-all duration-150",
        bare
          ? "text-muted hover:text-foreground"
          : "bg-black/40 text-muted-strong hover:bg-black/60 hover:text-foreground",
        liked && "text-accent hover:text-accent",
        dims,
        className,
      )}
    >
      <Heart
        className={cn(icon, liked && "fill-current")}
        strokeWidth={liked ? 0 : 2}
      />
    </button>
  );
}
