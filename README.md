# Airloom

Airloom is a restrained, living-room live TV guide and IPTV player for people who bring their own M3U playlists.

See [CHANGELOG.md](./CHANGELOG.md) for the release history and [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) for Airloom's visual principles, tokens, and component patterns.

## Features

- **Split channel guide & preview inspector**: Sticky left channel rail with active number tiles, horizontal time-based EPG grid with precision ruler ticks, thin muted-amber "now" line, elapsed-up-to-now cell wash, and a 16:9 right preview inspector (folding above the guide on iPad portrait).
- **Quick channel jump (`/`)**: Compact bottom-docked notch bar that expands in place to search channels by number, name, group, or currently airing program.
- **Responsive phone mode**: Switches below `768px` to a hairline-divided vertical **Now / Next** list with touch-friendly controls.
- **Preloaded demo guide**: Six fictional channels with local-time demo schedules, including two channels (**Meridian News** Ch 101 and **Fieldwork** Ch 103) backed by bundled local HLS **Demo Footage**.
- **Local M3U import & HLS playback**: Drag-and-drop, select, or paste `.m3u` / `.m3u8` playlists directly in the browser (plus a downloadable sample `.m3u`). Channels without guide data show **Schedule unavailable**. Plays browser-compatible HLS via `hls.js` or native Safari HLS with clear error recovery.
- **Device-local favorites & privacy**: Favorites and imported playlists persist in `localStorage` only; nothing is uploaded apart from direct media requests required for playback.
- **Keyboard, TV remote & touch navigation**: Arrow keys (`↑↓←→`), `Enter` to watch currently airing programs, `Escape` or TV Back to return to the exact cell and scroll position in the guide, `/` to jump to a channel, `F` to favorite, `N` to jump to now, plus Samsung Tizen and Android TV remote key mappings.

## Run Locally

```bash
npm install
npm run dev
```

Build and preview the static production bundle (Cloudflare Pages build command: `npm run build`, output directory: `dist`):

```bash
npm run build
npm run preview
```

## Multi-Platform TV Strategy (Tizen, Android TV, Apple TV, Roku)

Airloom separates pure domain logic (`src/core/`) from React rendering (`src/components/`) and browser HLS playback (`src/player/hlsAdapter.ts`):

- **Samsung Tizen TV**: Runs the static web bundle directly inside a Tizen `.wgt` package. Tizen remote key codes (`10009` Back, `427`/`428` Channel Up/Down, media keys, `tvinputdevice` registration) and 10-foot overscan spacing are wired into `src/core/remoteKeys.ts`.
- **Android & Android TV**: Works in Android TV browsers/WebView today; for production codec coverage (MPEG-TS, AC-3, hardware decoding), pair the shared EPG/M3U contract with a Kotlin + Jetpack Compose client backed by Media3 (`ExoPlayer`).
- **Apple TV (tvOS)**: Requires a native Swift / SwiftUI client with `AVPlayer` and the tvOS Focus Engine (tvOS does not allow App Store `WKWebView` apps), following the same design tokens and EPG state model.
- **Roku**: Requires a native BrightScript + SceneGraph channel using Roku's `Video` node for HLS/DASH playback, mirroring the same guide, preview, and focus restoration flow.
