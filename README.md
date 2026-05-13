# Wavelength — a Spotify-style music player on the Audius API

A Spotify-inspired music player built with Next.js 16 (App Router),
TypeScript, Tailwind v4, Zustand, and `lucide-react`. Streams real,
full-length music from the public Audius discovery API — no backend,
no API key, no auth.

## Why Audius

The original spec called for FreeToUse, but `api.freetouse.com` doesn't
expose a public tracks endpoint — it's a music-licensing service for
creators, not a streaming API. Audius is the only free option that
satisfies every constraint (full streams, no key, browser CORS).

## Run it

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

## What works

- Spotify-style layout: sidebar, top bar, sticky player footer
- Live trending and underground tracks on home
- Live search against the Audius catalog (debounced)
- Genre playlists at `/playlist/[id]` that fetch trending per genre
- Real cover art with a procedural gradient fallback
- Single `<audio>` element bound to a Zustand store
- Play / pause / next / previous / seek / volume / mute / shuffle / repeat
- **Queue panel** — desktop right slide-over, mobile bottom sheet
  - Up next + Recently played (history)
  - Drag-to-reorder with native HTML5 DnD
  - Remove from queue, clear queue, clear history
  - "Play next" and "Add to queue" actions on history rows
- **Favorites** — heart button on every song
  - `/liked` page with persisted liked songs
  - Liked Songs entry pinned to the top of the sidebar library
- **Keyboard shortcuts** (mounted globally, ignored in inputs)
  - Space — play/pause
  - ← / → — seek ±5s
  - Shift+← / Shift+→ — previous / next
  - ↑ / ↓ — volume ±5%
  - M — mute toggle, S — shuffle, R — repeat
- **Fullscreen player** at `/now-playing`
  - Large artwork, animated halo, blurred cover backdrop
  - Big controls + up-next preview
  - Hides the sidebar/top bar/player bar while open
- **Persistence** — Zustand `persist` middleware writes to localStorage
  - Restores: queue, current song, current position, volume, mute,
    shuffle, repeat, history, liked songs
  - Does *not* restore `isPlaying` (browsers block autoplay without
    user gesture), so playback always resumes paused

## Architecture

```txt
app/
  layout.tsx                Root layout + fonts + audio mount + global hooks
  page.tsx                  Home shell (renders <HomeView />)
  search/page.tsx           Live search
  playlist/page.tsx         Playlist index (genre tiles)
  playlist/[id]/page.tsx    Server shell; renders <PlaylistView />
  liked/page.tsx            Liked songs shell
  now-playing/page.tsx      Fullscreen player shell

components/
  views/                    Client-side page views with data fetching
    home-view.tsx
    playlist-view.tsx
    liked-view.tsx
    now-playing-view.tsx
  layout/                   Sidebar, Topbar, MainLayout, CollectionHeader
  player/                   AudioMount, PlayerBar, PlayButton, ProgressBar,
                            VolumeSlider, SongInfo, LikeButton, QueuePanel,
                            PlayCollectionButton
  cards/                    CoverArt (image + gradient fallback), SongCard,
                            PlaylistCard, SongRow
  ui/                       Section, Equalizer, skeletons, error-state
  store-hydration.tsx       Triggers client-only Zustand rehydration

lib/
  audius.ts                 Service layer: fetchTrending, fetchUnderground,
                            searchTracks, fetchTrack, normalizeTrack
  colors.ts                 Deterministic 3-stop palette for fallback art
  utils.ts                  cn, formatTime, shuffleWithSeed

hooks/
  use-fetch.ts              useFetch + useDebouncedFetch with abort
  use-player-shortcuts.ts   Global keyboard shortcuts hook

store/
  player-store.ts           Zustand player state (queue, history, playback)
                            with persist middleware
  favorites-store.ts        Liked songs with persist middleware
  ui-store.ts               Queue panel open/closed (not persisted)

types/
  index.ts                  Internal Song / Playlist types
  audius.ts                 Audius API response shapes

data/
  playlists.ts              Static genre-backed playlist definitions
```

## Persistence model

Two separate Zustand stores use `persist` middleware with
`skipHydration: true`. SSR renders the initial empty state, then the
`<StoreHydration />` component rehydrates from `localStorage` after
mount — no hydration mismatch.

Persisted keys:

- **`wavelength-player`**: queue, currentIndex, currentTime, history,
  volume, muted, shuffle, repeat. **Not** isPlaying or duration.
- **`wavelength-favorites`**: likedSongs (whole `Song` objects).

To wipe state, run `localStorage.clear()` in DevTools.

## Stack

- Next.js 16 · React 19
- TypeScript
- Tailwind CSS v4
- Zustand (with `persist` middleware)
- lucide-react
- Audius public discovery API
