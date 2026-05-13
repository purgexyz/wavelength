import type { Metadata, Viewport } from "next";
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
  title: "Noytify",
  description:
    "A simple Spotify-inspired music player built with Next.js, TypeScript, Tailwind, and Zustand, streaming from Audius.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Noytify",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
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
