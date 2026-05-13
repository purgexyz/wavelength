/**
 * Audius API response shapes. Only the fields we actually consume are typed —
 * the rest of the payload is wide open and intentionally not surfaced here.
 *
 * Reference: https://docs.audius.org/api/
 */

export type AudiusArtwork = {
  "150x150"?: string;
  "480x480"?: string;
  "1000x1000"?: string;
  mirrors?: string[];
};

export type AudiusUser = {
  id: string;
  handle: string;
  name: string;
  is_verified?: boolean;
  bio?: string | null;
  follower_count?: number;
  profile_picture?: AudiusArtwork | null;
};

export type AudiusTrack = {
  id: string;
  title: string;
  duration: number;
  genre: string | null;
  mood?: string | null;
  release_date?: string | null;
  play_count?: number;
  favorite_count?: number;
  is_streamable?: boolean;
  is_unlisted?: boolean;
  artwork: AudiusArtwork | null;
  user: AudiusUser;
  stream?: { url: string };
  permalink?: string;
};

export type AudiusEnvelope<T> = { data: T };

export type AudiusListResponse = AudiusEnvelope<AudiusTrack[]>;
export type AudiusTrackResponse = AudiusEnvelope<AudiusTrack>;
export type AudiusUserResponse = AudiusEnvelope<AudiusUser>;
