import { cn } from "@/lib/utils";

export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-white/[0.06]",
        className,
      )}
      aria-hidden
    />
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col gap-3 rounded-lg bg-surface-elevated/70 p-3"
        >
          <SkeletonBlock className="aspect-square w-full" />
          <SkeletonBlock className="h-3 w-3/4" />
          <SkeletonBlock className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function RowsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="grid grid-cols-[24px_1fr_auto] items-center gap-3 px-2 py-2"
        >
          <SkeletonBlock className="h-3 w-3" />
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-10 w-10" />
            <div className="flex flex-1 flex-col gap-2">
              <SkeletonBlock className="h-3 w-1/2" />
              <SkeletonBlock className="h-2.5 w-1/3" />
            </div>
          </div>
          <SkeletonBlock className="h-3 w-10" />
        </div>
      ))}
    </div>
  );
}
