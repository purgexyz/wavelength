import Link from "next/link";
import { cn } from "@/lib/utils";

type SectionProps = {
  title: string;
  subtitle?: string;
  href?: string;
  children: React.ReactNode;
  className?: string;
};

export function Section({
  title,
  subtitle,
  href,
  children,
  className,
}: SectionProps) {
  return (
    <section className={cn("flex flex-col gap-4", className)}>
      <header className="flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-muted">{subtitle}</p>
          )}
        </div>
        {href && (
          <Link
            href={href}
            className="text-xs font-semibold uppercase tracking-wider text-muted hover:text-foreground"
          >
            Show all
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}
