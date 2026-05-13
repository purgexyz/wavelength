"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, Library, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { label: "Home", href: "/", icon: Home, match: (p: string) => p === "/" },
  {
    label: "Search",
    href: "/search",
    icon: Search,
    match: (p: string) => p.startsWith("/search"),
  },
  {
    label: "Liked",
    href: "/liked",
    icon: Heart,
    match: (p: string) => p === "/liked",
  },
  {
    label: "Library",
    href: "/library",
    icon: Library,
    match: (p: string) =>
      p.startsWith("/library") || p.startsWith("/playlist"),
  },
] as const;

/**
 * Fixed bottom tab bar shown on mobile only (md:hidden). Mirrors the
 * sidebar's nav so users without a sidebar still have one-tap routing.
 */
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="shrink-0 border-t border-border bg-black/95 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-4">
        {items.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-2 py-1.5 text-[11px] font-medium transition-colors active:bg-white/5",
                  active
                    ? "text-foreground"
                    : "text-muted hover:text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-transform",
                    active && "scale-110",
                  )}
                  strokeWidth={active ? 2.4 : 2}
                />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
