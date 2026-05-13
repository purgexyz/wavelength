import type { Playlist } from "@/types";

/**
 * Genre-backed "playlists". Each one resolves to a live Audius trending query
 * scoped to a genre. The `id` is also the URL slug used in /playlist/[id].
 */
export const playlists: Playlist[] = [
  {
    id: "electronic",
    title: "Electronic Pulse",
    description: "Synths, pads, and steady electronic energy.",
    genre: "Electronic",
    colors: ["#0ea5e9", "#6366f1", "#020617"],
  },
  {
    id: "hip-hop",
    title: "Heavy Rotation",
    description: "Hip-hop and rap trending right now.",
    genre: "Hip-Hop/Rap",
    colors: ["#fb923c", "#dc2626", "#1e1b4b"],
  },
  {
    id: "pop",
    title: "Bright Pop",
    description: "Hooks, hooks, and more hooks.",
    genre: "Pop",
    colors: ["#f472b6", "#a855f7", "#1e1b4b"],
  },
  {
    id: "rock",
    title: "Loud Catalog",
    description: "Guitars, drums, attitude.",
    genre: "Rock",
    colors: ["#dc2626", "#7c2d12", "#0c0a09"],
  },
  {
    id: "dance",
    title: "Dance Floor",
    description: "Built for movement.",
    genre: "Dance",
    colors: ["#22d3ee", "#3b82f6", "#1e1b4b"],
  },
  {
    id: "house",
    title: "House Sessions",
    description: "Four-on-the-floor and warm filters.",
    genre: "House",
    colors: ["#fde047", "#84cc16", "#064e3b"],
  },
  {
    id: "ambient",
    title: "Soft Focus",
    description: "Long pads and patient melodies.",
    genre: "Ambient",
    colors: ["#a78bfa", "#1e1b4b", "#020617"],
  },
  {
    id: "rnb",
    title: "After Hours",
    description: "R&B/Soul to round out the night.",
    genre: "R&B/Soul",
    colors: ["#ec4899", "#7c3aed", "#1d4ed8"],
  },
];

export function getPlaylistById(id: string): Playlist | undefined {
  return playlists.find((p) => p.id === id);
}
