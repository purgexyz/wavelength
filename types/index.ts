export type Song = {
  id: string;
  title: string;
  artist: string;
  /** Artist handle on the source service, used for "go to artist" links. */
  artistHandle?: string;
  /** Genre or "Singles" if unknown. */
  album: string;
  /** Source audio URL — must be playable in a normal <audio> element. */
  audio: string;
  /** Duration in seconds (0 if unknown). */
  duration: number;
  /** Real cover image URL if available. Falls back to procedural gradient. */
  coverUrl?: string;
  /** Deterministic gradient stops used as artwork fallback. */
  colors: [string, string, string];
  /**
   * Pre-shipped lyrics that bypass the LRCLIB fetcher. Useful for tracks
   * that aren't in the community catalog (school hymns, originals, etc.).
   * Provide `plain`, `synced` (LRC format), or both.
   */
  staticLyrics?: { plain?: string; synced?: string };
};

export type Playlist = {
  id: string;
  title: string;
  description: string;
  /** Audius genre slug used when fetching tracks for this playlist. */
  genre: string;
  /** Static gradient for the tile (artwork is procedural for playlists). */
  colors: [string, string, string];
};
