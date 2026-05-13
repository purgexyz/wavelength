"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PlayerBar } from "@/components/player/player-bar";
import { QueuePanel } from "@/components/player/queue-panel";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const fullscreen =
    pathname === "/now-playing" || pathname.startsWith("/song/");

  if (fullscreen) {
    // Render only the page contents; the now-playing view paints its own chrome.
    // QueuePanel stays mounted so it can be opened from the fullscreen view too.
    return (
      <div className="min-h-[100dvh] bg-black text-foreground">
        {children}
        <QueuePanel />
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] min-h-[100dvh] flex-col bg-black text-foreground">
      <div className="flex min-h-0 flex-1 gap-0 md:gap-0">
        <div className="hidden w-[280px] shrink-0 md:flex">
          <Sidebar />
        </div>
        <main className="relative min-h-0 flex-1 overflow-hidden">
          <div className="flex h-full flex-col overflow-y-auto rounded-none md:m-2 md:rounded-xl md:bg-background">
            <Topbar />
            <div className="flex-1 px-4 pb-6 pt-2 sm:px-6 lg:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
      <PlayerBar />
      <MobileNav />
      <QueuePanel />
    </div>
  );
}
