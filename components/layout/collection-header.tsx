import { CoverArt } from "@/components/cards/cover-art";
import { cn, formatTime } from "@/lib/utils";

type CollectionHeaderProps = {
  kind: string;
  title: string;
  subtitle?: string;
  meta?: string;
  cover: [string, string, string];
  coverUrl?: string;
  seed: string;
  /** Used to subtly tint the background gradient. */
  tintColor?: string;
  className?: string;
  totalSeconds?: number;
  totalCount?: number;
};

export function CollectionHeader({
  kind,
  title,
  subtitle,
  meta,
  cover,
  coverUrl,
  seed,
  tintColor,
  className,
  totalSeconds,
  totalCount,
}: CollectionHeaderProps) {
  const tint = tintColor ?? cover[0];

  return (
    <header
      className={cn(
        "relative isolate -mx-4 -mt-2 overflow-hidden rounded-b-2xl px-4 py-8 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8",
        className,
      )}
    >
      <div
        className="absolute inset-0 -z-10 opacity-90"
        style={{
          background: `linear-gradient(180deg, ${tint} -20%, rgba(10,10,10,0.92) 80%)`,
        }}
      />
      <div
        className="absolute inset-0 -z-10 opacity-60 mix-blend-overlay"
        style={{
          background:
            "radial-gradient(ellipse at top left, rgba(255,255,255,0.18), transparent 60%)",
        }}
      />
      <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-end">
        <CoverArt
          colors={cover}
          seed={seed}
          imageUrl={coverUrl}
          alt={title}
          rounded="lg"
          className="h-44 w-44 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.7)] sm:h-52 sm:w-52"
        />
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/80">
            {kind}
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-3 max-w-2xl text-sm text-muted-strong">
              {subtitle}
            </p>
          )}
          <p className="mt-4 text-xs text-muted">
            {meta}
            {meta && (totalCount !== undefined || totalSeconds !== undefined) && (
              <span aria-hidden> · </span>
            )}
            {totalCount !== undefined && (
              <span>{totalCount} songs</span>
            )}
            {totalSeconds !== undefined && (
              <>
                <span aria-hidden> · </span>
                <span>{formatTime(totalSeconds)} total</span>
              </>
            )}
          </p>
        </div>
      </div>
    </header>
  );
}
