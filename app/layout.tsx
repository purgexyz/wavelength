import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { MainLayout } from "@/components/layout/main-layout";
import { AudioMount } from "@/components/player/audio-mount";
import { StoreHydration } from "@/components/store-hydration";
import { PlayerShortcuts } from "@/hooks/use-player-shortcuts";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wavelength — a Spotify-style player",
  description:
    "A simple Spotify-inspired music player built with Next.js, TypeScript, Tailwind, and Zustand, streaming from Audius.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">
        <MainLayout>{children}</MainLayout>
        <AudioMount />
        <StoreHydration />
        <PlayerShortcuts />
      </body>
    </html>
  );
}
