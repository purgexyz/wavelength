"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, Library, Music2, Search } from "lucide-react";
import { useFavorites } from "@/store/favorites-store";
import { playlists } from "@/data/playlists";
import { CoverArt } from "@/components/cards/cover-art";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Home", href: "/", icon: Home },
  { label: "Search", href: "/search", icon: Search },
];

export function Sidebar() {
  const pathname = usePathname();
  const likedCount = useFavorites((s) => s.likedSongs.length);

  return (
    <aside className="flex h-full flex-col gap-2 p-2 text-sm">
      <nav className="rounded-xl bg-surface px-2 py-3">
        <Link
          href="/"
          className="mb-2 flex items-center gap-2 px-3 py-2 text-foreground"
        >
          <span
            className="grid h-8 w-8 place-items-center rounded-md text-background"
            style={{ background: "var(--accent)" }}
          >
            <Music2 className="h-4 w-4" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Wavelength
          </span>
        </Link>
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 font-medium transition-colors",
                    active
                      ? "bg-surface-hover text-foreground"
                      : "text-muted hover:text-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <section className="flex min-h-0 flex-1 flex-col rounded-xl bg-surface">
        <header className="flex items-center justify-between px-4 py-3 text-muted">
          <div className="flex items-center gap-2">
            <Library className="h-5 w-5" />
            <span className="font-medium text-foreground">Your library</span>
          </div>
          <span className="rounded-full bg-surface-hover px-2 py-0.5 text-[11px] font-medium text-muted-strong">
            {playlists.length + 1}
          </span>
        </header>

        <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          <li>
            <Link
              href="/liked"
              className={cn(
                "flex items-center gap-3 rounded-md p-2 transition-colors",
                pathname === "/liked"
                  ? "bg-surface-hover"
                  : "hover:bg-surface-hover/70",
              )}
            >
              <span
                className="grid h-12 w-12 shrink-0 place-items-center rounded-sm"
                style={{
                  background:
                    "linear-gradient(135deg, #a78bfa 0%, #6366f1 50%, #1e1b4b 100%)",
                }}
                aria-hidden
              >
                <Heart className="h-5 w-5 fill-white text-white" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  Liked Songs
                </p>
                <p className="truncate text-xs text-muted">
                  Playlist · {likedCount} song{likedCount === 1 ? "" : "s"}
                </p>
              </div>
            </Link>
          </li>
          {playlists.map((p) => {
            const href = `/playlist/${p.id}`;
            const active = pathname === href;
            return (
              <li key={p.id}>
                <Link
                  href={href}
                  className={cn(
                    "flex items-center gap-3 rounded-md p-2 transition-colors",
                    active ? "bg-surface-hover" : "hover:bg-surface-hover/70",
                  )}
                >
                  <CoverArt
                    colors={p.colors}
                    seed={p.id}
                    rounded="sm"
                    className="h-12 w-12 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {p.title}
                    </p>
                    <p className="truncate text-xs text-muted">
                      Playlist · {p.genre}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </aside>
  );
}
