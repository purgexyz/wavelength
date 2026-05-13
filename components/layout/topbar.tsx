"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Topbar() {
  const router = useRouter();

  return (
    <div className="sticky top-0 z-10 flex items-center gap-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent px-6 py-3 backdrop-blur-md">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="grid h-8 w-8 place-items-center rounded-full bg-black/60 text-foreground/80 transition-colors hover:bg-black/80 hover:text-foreground"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => router.forward()}
          aria-label="Go forward"
          className="grid h-8 w-8 place-items-center rounded-full bg-black/60 text-foreground/60 transition-colors hover:bg-black/80 hover:text-foreground"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <span className="hidden text-xs text-muted sm:inline">
          Built with Next.js · mock data only
        </span>
        <div
          className="grid h-8 w-8 place-items-center rounded-full bg-surface-elevated text-xs font-semibold uppercase tracking-wider text-foreground"
          aria-label="User"
        >
          WV
        </div>
      </div>
    </div>
  );
}
