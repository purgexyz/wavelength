"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

type ErrorStateProps = {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
};

export function ErrorState({
  title = "Couldn't load this section",
  message = "The music service didn't respond. Check your connection and try again.",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface-elevated/60 p-8 text-center",
        className,
      )}
    >
      <div className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.04] text-muted">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <div>
        <p className="font-display text-lg font-semibold text-foreground">
          {title}
        </p>
        <p className="mt-1 text-sm text-muted">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 inline-flex items-center gap-2 rounded-full border border-border bg-white/[0.04] px-4 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-white/[0.08]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  message,
  className,
}: {
  title: string;
  message?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-surface-elevated/40 p-10 text-center",
        className,
      )}
    >
      <p className="font-display text-2xl font-semibold tracking-tight">
        {title}
      </p>
      {message && <p className="mt-2 text-sm text-muted">{message}</p>}
    </div>
  );
}
