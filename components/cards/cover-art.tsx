"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type CoverArtProps = {
  colors: [string, string, string];
  /** Short label used to seed the visual pattern (id, title, etc.). */
  seed: string;
  /** Optional real cover URL. Renders on top of the gradient; gradient shows through on error. */
  imageUrl?: string;
  className?: string;
  rounded?: "sm" | "md" | "lg" | "full";
  /** Image alt text — usually the title. */
  alt?: string;
};

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Real cover image when available, with a procedural gradient + stencil glyph
 * as the always-rendered backdrop. If the image fails to load, the gradient
 * stays visible — no broken-image state.
 */
export function CoverArt({
  colors,
  seed,
  imageUrl,
  className,
  rounded = "md",
  alt,
}: CoverArtProps) {
  const [failed, setFailed] = useState(false);
  const h = hash(seed);
  const angle = (h % 360) | 0;
  const blobX = 20 + (h % 50);
  const blobY = 20 + ((h >> 4) % 50);
  const blobR = 30 + ((h >> 8) % 25);
  const glyph = (h % 6) as 0 | 1 | 2 | 3 | 4 | 5;

  const radius =
    rounded === "full"
      ? "rounded-full"
      : rounded === "lg"
        ? "rounded-2xl"
        : rounded === "sm"
          ? "rounded-sm"
          : "rounded-md";

  const showImage = !!imageUrl && !failed;

  return (
    <div
      className={cn(
        "relative isolate aspect-square overflow-hidden",
        radius,
        className,
      )}
      style={{
        background: `linear-gradient(${angle}deg, ${colors[0]} 0%, ${colors[1]} 55%, ${colors[2]} 100%)`,
      }}
    >
      <div
        className="absolute -z-0 opacity-70 mix-blend-screen blur-2xl"
        style={{
          width: `${blobR}%`,
          height: `${blobR}%`,
          left: `${blobX}%`,
          top: `${blobY}%`,
          background: colors[0],
          borderRadius: "9999px",
        }}
      />
      {!showImage && (
        <svg
          viewBox="0 0 100 100"
          aria-hidden
          className="absolute inset-0 h-full w-full opacity-90"
        >
          <defs>
            <linearGradient id={`g-${seed}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="rgba(255,255,255,0.85)" />
              <stop offset="1" stopColor="rgba(255,255,255,0.25)" />
            </linearGradient>
          </defs>
          {glyph === 0 && (
            <circle
              cx="50"
              cy="50"
              r="22"
              fill="none"
              stroke={`url(#g-${seed})`}
              strokeWidth="1.2"
            />
          )}
          {glyph === 1 && (
            <g
              fill="none"
              stroke={`url(#g-${seed})`}
              strokeWidth="1"
              strokeLinecap="round"
            >
              <path d="M10 70 Q 50 30 90 70" />
              <path d="M10 80 Q 50 40 90 80" />
              <path d="M10 60 Q 50 20 90 60" />
            </g>
          )}
          {glyph === 2 && (
            <g
              fill="none"
              stroke={`url(#g-${seed})`}
              strokeWidth="1"
              strokeLinecap="square"
            >
              <rect x="20" y="20" width="60" height="60" />
              <rect x="32" y="32" width="36" height="36" />
              <rect x="44" y="44" width="12" height="12" />
            </g>
          )}
          {glyph === 3 && (
            <g
              fill="none"
              stroke={`url(#g-${seed})`}
              strokeWidth="1"
              strokeLinecap="round"
            >
              <path d="M20 80 L 50 20 L 80 80 Z" />
              <path d="M30 80 L 50 40 L 70 80 Z" />
            </g>
          )}
          {glyph === 4 && (
            <g fill="none" stroke={`url(#g-${seed})`} strokeWidth="0.8">
              {Array.from({ length: 9 }).map((_, i) => (
                <line
                  key={i}
                  x1={10 + i * 10}
                  y1="10"
                  x2={10 + i * 10}
                  y2="90"
                />
              ))}
            </g>
          )}
          {glyph === 5 && (
            <g fill={`url(#g-${seed})`} opacity="0.85">
              <circle cx="30" cy="50" r="6" />
              <circle cx="50" cy="50" r="10" />
              <circle cx="72" cy="50" r="4" />
            </g>
          )}
        </svg>
      )}
      {showImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={alt ?? ""}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
    </div>
  );
}
