import { cn } from "@/lib/utils";

type EqualizerProps = {
  active?: boolean;
  className?: string;
};

/**
 * Tiny animated bars — used as the now-playing indicator in song rows.
 */
export function Equalizer({ active = true, className }: EqualizerProps) {
  return (
    <span
      className={cn(
        "inline-flex h-3 items-end gap-[2px]",
        !active && "opacity-50",
        className,
      )}
      aria-hidden
    >
      <span
        className="block w-[2px] rounded-full bg-accent eq-bar"
        style={{
          height: "100%",
          animationPlayState: active ? "running" : "paused",
          animationDelay: "0ms",
        }}
      />
      <span
        className="block w-[2px] rounded-full bg-accent eq-bar"
        style={{
          height: "100%",
          animationPlayState: active ? "running" : "paused",
          animationDelay: "120ms",
        }}
      />
      <span
        className="block w-[2px] rounded-full bg-accent eq-bar"
        style={{
          height: "100%",
          animationPlayState: active ? "running" : "paused",
          animationDelay: "260ms",
        }}
      />
      <span
        className="block w-[2px] rounded-full bg-accent eq-bar"
        style={{
          height: "100%",
          animationPlayState: active ? "running" : "paused",
          animationDelay: "60ms",
        }}
      />
    </span>
  );
}
