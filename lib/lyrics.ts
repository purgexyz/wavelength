import type { Song } from "@/types";

/**
 * Lyrics service. Uses LRCLIB (https://lrclib.net) — free, no API key,
 * community-sourced. Returns synced (timed) and/or plain lyrics.
 *
 * Matching strategy:
 *   1. /api/get — strict match by track_name + artist_name + duration
 *   2. /api/search — fuzzy fallback when /get returns 404
 *
 * Results are cached at module scope, keyed by song id, so multiple
 * components requesting the same song share one request.
 */

export type LyricLine = {
  /** Seconds from track start. */
  time: number;
  text: string;
};

export type Lyrics = {
  plain: string | null;
  synced: LyricLine[] | null;
  instrumental: boolean;
  /** What LRCLIB matched against — useful for an attribution line. */
  source?: { trackName: string; artistName: string };
};

const API = "https://lrclib.net/api";
const CLIENT_HEADER = {
  "Lrclib-Client": "noytify (Spotify-style demo player)",
};

type LrclibRecord = {
  id: number;
  trackName: string;
  artistName: string;
  albumName?: string;
  duration: number;
  instrumental: boolean;
  plainLyrics: string | null;
  syncedLyrics: string | null;
};

const cache = new Map<string, Lyrics | null>();
const inflight = new Map<string, Promise<Lyrics | null>>();

/**
 * Audius is mostly user uploads, so the artist field is the uploader's
 * handle (e.g. "@davidjonnes099") and titles look like
 * "Real Artist - Real Title [yt-id] (Official Audio)". This recovers
 * sensible inputs for LRCLIB by splitting on " - " and stripping the
 * usual junk.
 */
export function cleanForLyrics(
  rawTitle: string,
  rawArtist: string,
): { title: string; artist: string } {
  let title = (rawTitle ?? "").trim();
  let artist = (rawArtist ?? "").trim();

  // Trailing YouTube-style ID: [dQw4w9WgXcQ] or (dQw4w9WgXcQ).
  title = title.replace(/\s*[[(][A-Za-z0-9_-]{10,12}[\])]\s*$/g, "");

  // Split "Artist - Title" / "Artist – Title" / "Artist — Title".
  const dashSplit = title.match(/^(.{1,60}?)\s+[-–—]\s+(.+)$/);
  if (dashSplit) {
    artist = dashSplit[1].trim();
    title = dashSplit[2].trim();
  }

  // Strip parenthetical noise like (Official Audio), (Lyric Video), (Remix).
  const noiseTokens =
    "official|audio|video|lyric|lyrics|hd|hq|mv|music video|visualizer|live|extended|sped[-\\s]?up|slowed|reverb|remix|cover|bootleg|edit|mix|version|remaster(?:ed)?|explicit|clean|radio|instrumental|acoustic|piano|karaoke|vip|flip|prod";
  const noiseRe = new RegExp(
    `\\s*[([][^()\\[\\]]*?\\b(?:${noiseTokens})\\b[^()\\[\\]]*?[)\\]]`,
    "gi",
  );
  for (let i = 0; i < 3; i++) {
    const before = title;
    title = title.replace(noiseRe, "").trim();
    if (title === before) break;
  }

  // Strip trailing "feat. ..." / "ft. ..." sections.
  title = title.replace(/\s*\b(ft\.?|feat\.?|featuring|with)\s+.*$/i, "");

  // Drop the "@" on uploader handles. "@davidjonnes099" -> "davidjonnes099".
  artist = artist.replace(/^@+/, "");

  // Strip leftover decorative symbols at the edges.
  const trim = /^[\s\W_]+|[\s\W_]+$/gu;
  title = title.replace(trim, "");
  artist = artist.replace(trim, "");

  title = title.replace(/\s+/g, " ").trim();
  artist = artist.replace(/\s+/g, " ").trim();

  return { title, artist };
}

/**
 * Parse LRC text into sorted `LyricLine[]`. Supports lines with multiple
 * timestamp tags (e.g. `[00:12.34][00:45.67]chorus line`) and ignores
 * metadata tags like `[ar:Artist]`, `[length:03:45]`.
 */
export function parseLrc(lrc: string): LyricLine[] {
  const lines: LyricLine[] = [];
  const tag = /\[(\d+):(\d{2})(?:[.:](\d{1,3}))?\]/g;

  for (const raw of lrc.split(/\r?\n/)) {
    const matches = [...raw.matchAll(tag)];
    if (matches.length === 0) continue;

    const last = matches[matches.length - 1];
    const text = raw.slice((last.index ?? 0) + last[0].length).trim();
    if (!text) continue;

    for (const m of matches) {
      const min = parseInt(m[1], 10);
      const sec = parseInt(m[2], 10);
      const frac = m[3] ? parseInt(m[3].padEnd(3, "0"), 10) / 1000 : 0;
      lines.push({ time: min * 60 + sec + frac, text });
    }
  }

  lines.sort((a, b) => a.time - b.time);
  return lines;
}

function toLyrics(rec: LrclibRecord): Lyrics {
  return {
    plain: rec.plainLyrics?.trim() || null,
    synced: rec.syncedLyrics ? parseLrc(rec.syncedLyrics) : null,
    instrumental: !!rec.instrumental,
    source: { trackName: rec.trackName, artistName: rec.artistName },
  };
}

type Probe = { title: string; artist: string; duration?: number };

async function tryGet(p: Probe, signal?: AbortSignal): Promise<Lyrics | null> {
  const params = new URLSearchParams({
    track_name: p.title,
    artist_name: p.artist,
  });
  if (p.duration && p.duration > 0) {
    params.set("duration", String(Math.round(p.duration)));
  }
  const res = await fetch(`${API}/get?${params}`, {
    headers: CLIENT_HEADER,
    signal,
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`LRCLIB /get failed: ${res.status}`);
  const rec = (await res.json()) as LrclibRecord;
  return toLyrics(rec);
}

async function trySearch(
  p: Probe,
  signal?: AbortSignal,
): Promise<Lyrics | null> {
  const params = new URLSearchParams();
  if (p.title) params.set("track_name", p.title);
  if (p.artist) params.set("artist_name", p.artist);
  const res = await fetch(`${API}/search?${params}`, {
    headers: CLIENT_HEADER,
    signal,
  });
  if (!res.ok) return null;
  const records = (await res.json()) as LrclibRecord[];
  if (!records.length) return null;

  const target = p.duration && p.duration > 0 ? p.duration : null;
  const scored = records
    .map((r) => ({
      r,
      durationDelta:
        target !== null ? Math.abs((r.duration ?? 0) - target) : 0,
      hasSynced: !!r.syncedLyrics,
    }))
    .sort((a, b) => {
      if (a.hasSynced !== b.hasSynced) return a.hasSynced ? -1 : 1;
      return a.durationDelta - b.durationDelta;
    });

  return toLyrics(scored[0].r);
}

function hasContent(l: Lyrics | null): boolean {
  return !!l && (!!l.synced?.length || !!l.plain || l.instrumental);
}

async function fetchInternal(
  song: Song,
  signal?: AbortSignal,
): Promise<Lyrics | null> {
  const cleaned = cleanForLyrics(song.title, song.artist);
  if (!cleaned.title) return null;

  const probe: Probe = {
    title: cleaned.title,
    artist: cleaned.artist || song.artist,
    duration: song.duration,
  };

  // 1. Strict match with cleaned inputs + duration.
  try {
    const exact = await tryGet(probe, signal);
    if (hasContent(exact)) return exact;
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    // Network/server hiccup — try search anyway.
  }

  // 2. Fuzzy fallback with cleaned inputs (no duration constraint).
  try {
    const fuzzy = await trySearch(probe, signal);
    if (hasContent(fuzzy)) return fuzzy;
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
  }

  return null;
}

export async function fetchLyrics(
  song: Song,
  opts?: { signal?: AbortSignal },
): Promise<Lyrics | null> {
  // Hard-coded lyrics short-circuit the network entirely.
  if (song.staticLyrics) {
    const { plain, synced } = song.staticLyrics;
    return {
      plain: plain?.trim() || null,
      synced: synced ? parseLrc(synced) : null,
      instrumental: false,
      source: { trackName: song.title, artistName: song.artist },
    };
  }

  const key = song.id;
  if (cache.has(key)) return cache.get(key) ?? null;
  const existing = inflight.get(key);
  if (existing) return existing;

  const p = fetchInternal(song, opts?.signal)
    .then((result) => {
      cache.set(key, result);
      inflight.delete(key);
      return result;
    })
    .catch((err) => {
      inflight.delete(key);
      throw err;
    });

  inflight.set(key, p);
  return p;
}

/**
 * Binary search for the last lyric line whose time is <= `t`.
 * Returns -1 if `t` is before the first line.
 */
export function activeLineIndex(lines: LyricLine[], t: number): number {
  if (lines.length === 0 || t < lines[0].time) return -1;
  let lo = 0;
  let hi = lines.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (lines[mid].time <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
