"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Music2 } from "lucide-react";

export function Topbar() {
  const router = useRouter();

  return (
    <div
      className="sticky top-0 z-10 flex items-center gap-2 bg-gradient-to-b from-black/80 via-black/40 to-transparent px-4 py-3 backdrop-blur-md sm:gap-3 sm:px-6"
      style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
    >
      {/* Mobile brand mark stands in for the hidden sidebar. */}
      <div className="flex items-center gap-2 md:hidden">
        <span
          aria-hidden
          className="grid h-8 w-8 place-items-center rounded-md text-background"
          style={{ background: "var(--accent)" }}
        >
          <Music2 className="h-4 w-4" />
        </span>
        <span className="font-display text-base font-semibold tracking-tight">
          Noytify
        </span>
      </div>
      <div className="hidden items-center gap-2 md:flex">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="grid h-9 w-9 place-items-center rounded-full bg-black/60 text-foreground/80 transition-colors hover:bg-black/80 hover:text-foreground"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => router.forward()}
          aria-label="Go forward"
          className="grid h-9 w-9 place-items-center rounded-full bg-black/60 text-foreground/60 transition-colors hover:bg-black/80 hover:text-foreground"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <span className="hidden text-xs text-muted lg:inline">
          music site by{" "}
          <span className="font-medium text-foreground">purgexyz</span>
        </span>
        <div
          className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-accent to-emerald-700 text-[11px] font-bold uppercase tracking-wider text-black shadow-[0_4px_12px_-4px_rgba(29,185,84,0.6)]"
          aria-label="purgexyz"
          title="purgexyz"
        >
          PX
        </div>
      </div>
    </div>
  );
}
