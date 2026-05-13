import type {
  AudiusListResponse,
  AudiusTrack,
  AudiusTrackResponse,
} from "@/types/audius";
import type { Song } from "@/types";
import { paletteFor } from "@/lib/colors";

/**
 * Audius service layer. Fully client-side, no API key required.
 * Discovery providers are publicly available and CORS-enabled.
 *
 * Docs: https://docs.audius.org/api/
 */

const API = "https://discoveryprovider.audius.co/v1";
const APP_NAME = "wavelength";

/** Best-quality artwork available, falling back through sizes. */
function pickArtwork(track: AudiusTrack): string | undefined {
  const a = track.artwork;
  return a?.["480x480"] ?? a?.["1000x1000"] ?? a?.["150x150"] ?? undefined;
}

/**
 * Stream URL via the discovery node redirect. The node signs a fresh stream
 * URL on each request, so this is safe to cache and reuse without expiring.
 */
function streamUrl(trackId: string): string {
  return `${API}/tracks/${encodeURIComponent(trackId)}/stream?app_name=${APP_NAME}`;
}

/** Normalize an Audius track into the app's internal Song shape. */
export function normalizeTrack(track: AudiusTrack): Song {
  return {
    id: track.id,
    title: track.title,
    artist: track.user?.name ?? "Unknown artist",
    artistHandle: track.user?.handle,
    album: track.genre || "Singles",
    audio: streamUrl(track.id),
    duration: Math.max(0, Math.floor(track.duration ?? 0)),
    coverUrl: pickArtwork(track),
    colors: paletteFor(track.id),
  };
}

async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  const sep = path.includes("?") ? "&" : "?";
  const url = `${API}${path}${sep}app_name=${APP_NAME}`;
  const res = await fetch(url, { ...init, cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Audius ${path} failed: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export type TrendingTime = "week" | "month" | "year" | "allTime";

export async function fetchTrending(opts?: {
  genre?: string;
  time?: TrendingTime;
  limit?: number;
  signal?: AbortSignal;
}): Promise<Song[]> {
  const params = new URLSearchParams();
  if (opts?.genre) params.set("genre", opts.genre);
  if (opts?.time) params.set("time", opts.time);
  const limit = opts?.limit ?? 20;
  const q = params.toString();
  const json = await getJson<AudiusListResponse>(
    `/tracks/trending${q ? `?${q}` : ""}`,
    { signal: opts?.signal },
  );
  return json.data.slice(0, limit).map(normalizeTrack);
}

export async function fetchUnderground(opts?: {
  limit?: number;
  signal?: AbortSignal;
}): Promise<Song[]> {
  const json = await getJson<AudiusListResponse>(
    `/tracks/trending/underground`,
    { signal: opts?.signal },
  );
  return json.data.slice(0, opts?.limit ?? 20).map(normalizeTrack);
}

export async function searchTracks(
  query: string,
  opts?: { limit?: number; signal?: AbortSignal },
): Promise<Song[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const json = await getJson<AudiusListResponse>(
    `/tracks/search?query=${encodeURIComponent(trimmed)}`,
    { signal: opts?.signal },
  );
  return json.data.slice(0, opts?.limit ?? 20).map(normalizeTrack);
}

export async function fetchTrack(
  id: string,
  opts?: { signal?: AbortSignal },
): Promise<Song | null> {
  try {
    const json = await getJson<AudiusTrackResponse>(
      `/tracks/${encodeURIComponent(id)}`,
      { signal: opts?.signal },
    );
    return json.data ? normalizeTrack(json.data) : null;
  } catch {
    return null;
  }
}

/**
 * Audius's native trending is indie/EDM. To surface "names you've heard of"
 * for the demo, we fan out searches for a curated list of mainstream artists
 * and merge the results. Most of these tracks are user-uploaded re-encodes,
 * not official releases.
 */
const MAINSTREAM_ARTISTS = [
  "Taylor Swift",
  "Drake",
  "Kanye West",
  "The Weeknd",
  "Billie Eilish",
  "Ariana Grande",
  "Bad Bunny",
  "Travis Scott",
  "Dua Lipa",
  "Post Malone",
  "Olivia Rodrigo",
  "Harry Styles",
  "SZA",
  "Doja Cat",
];

export async function fetchMainstreamPicks(opts?: {
  limit?: number;
  perArtist?: number;
  signal?: AbortSignal;
}): Promise<Song[]> {
  const perArtist = opts?.perArtist ?? 2;
  const results = await Promise.allSettled(
    MAINSTREAM_ARTISTS.map((artist) =>
      searchTracks(artist, { limit: perArtist, signal: opts?.signal }),
    ),
  );
  // Interleave one track per artist on each pass so the feed feels mixed,
  // not dumped artist-by-artist.
  const buckets: Song[][] = results.map((r) =>
    r.status === "fulfilled" ? r.value : [],
  );
  const ordered: Song[] = [];
  const maxLen = Math.max(0, ...buckets.map((b) => b.length));
  for (let pass = 0; pass < maxLen; pass++) {
    for (const bucket of buckets) {
      const t = bucket[pass];
      if (t) ordered.push(t);
    }
  }
  // Dedupe by id, preserving order.
  const seen = new Set<string>();
  const deduped: Song[] = [];
  for (const t of ordered) {
    if (seen.has(t.id)) continue;
    seen.add(t.id);
    deduped.push(t);
  }
  return deduped.slice(0, opts?.limit ?? 24);
}
