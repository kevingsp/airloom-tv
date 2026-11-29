# Changelog

All notable changes and build records for Airloom are documented in this file.

## [0.1.0] - 2026-11-29

### Added

- **Brand Identity & Visual System** (`src/styles/tokens.css`, `src/styles/app.css`, `src/components/AirloomMark.tsx`, `public/favicon.svg`)
  - Matte warm charcoal surface elevation (`#111110`, `#161614`, `#1c1c19`, `#22211e`, `#292722`), warm ivory wordmark and primary text (`#f4efe6`), and muted amber reserved for focus, the "now" line, and primary watch actions (`#c99951` / `#d9aa61`).
  - Simple geometric app mark and SVG favicon drawn with three interwoven broadcast lines.
  - Strict 4px spacing scale, high-visibility 10-foot keyboard focus rings, and text contrast clearing 4.5:1 across all surfaces.
- **Channel Guide ("What's on now?")** (`src/components/HeaderBar.tsx`, `src/components/PreviewBand.tsx`, `src/components/GuideGrid.tsx`, `src/components/MobileGuideList.tsx`)
  - Desktop, iPad, and TV horizontal EPG layout with a sticky left channel rail, 30-minute time axis, thin muted-amber "now" line, and flush hairline program cells.
  - Preview band displaying the focused program's channel, status, title, local time window, minutes remaining, and one-sentence description, paired with Watch and Favorite actions.
  - Responsive phone layout (`< 768px`) switching automatically to a vertical **Now / Next** hairline list.
- **Preloaded Demo Channels & Bundled Local HLS Footage** (`src/core/demoGuide.ts`, `public/demo/`)
  - Six fictional channels (**101 Meridian News**, **102 Kino Noir**, **103 Fieldwork**, **104 Atelier**, **105 Velocity Sport**, **106 Nightwave**) with dynamic local-time schedules.
  - Bundled static 720p H.264/AAC HLS demo streams (`stream.m3u8` + `.ts` segments) for **Meridian News** and **Fieldwork**, clearly labeled as **Demo Footage**.
- **Local M3U Import & HLS Playback** (`src/core/m3uParser.ts`, `src/components/ImportPlaylistModal.tsx`, `src/player/hlsAdapter.ts`, `src/components/PlayerOverlay.tsx`)
  - Client-side `#EXTM3U` / `#EXTINF` parser supporting local file selection, drag-and-drop, pasted M3U text, and a downloadable sample `.m3u`.
  - Channels without EPG data display **Schedule unavailable** and remain focusable and playable.
  - Browser playback via `hls.js` with native HLS fallback (Safari/iOS) and direct `<video>` fallback, plus structured error messages for offline/404, 401/403, CORS/network, mixed content, unsupported protocols (RTSP/RTMP/UDP), and codec failures.
- **Device-Local Persistence & Keyboard / TV Remote Support** (`src/core/storage.ts`, `src/core/guideNavigation.ts`, `src/core/remoteKeys.ts`)
  - Favorites and imported playlists persist strictly in browser `localStorage`; playlist data and stream URLs are never uploaded.
  - Time-anchored 2D arrow-key navigation across the EPG grid, `Enter` to watch currently airing programs, `Escape` / TV Back to close the player and restore the exact focused cell and scroll position, `F` to favorite, and `N` to jump to now.
  - Smart TV remote key normalization for Samsung Tizen (`tvinputdevice` key registration, Back `10009`, Channel Up/Down `427`/`428`, media keys) and Android TV D-pad/Back keys.
- **Static Hosting Configuration** (`vite.config.ts`, `public/_headers`)
  - Vite static production build targeting Cloudflare Pages (`npm run build` -> `dist`) with `hls.js` chunk splitting and Cloudflare `_headers` MIME rules for `.m3u8` and `.ts` files.

### Changed (Design Audit & Cleanup via NYshift Skills)

Applied `restraint`, `color`, `alignment`, `defaults`, `copy`, and `motion` from `nyshift.com/skills`:

- **Restraint**: Removed decorative radial/linear gradient glows, boxed segmented controls, stacked pill badges in the preview band, `<kbd>` keycap chips inside buttons, the unrequested bottom shortcut footer, and unused icon exports (`UploadIcon`, `AlertIcon`). Replaced floating card-in-grid program cells with flush hairline cells and replaced nested mobile cards with hairline-divided Now/Next rows.
- **Color**: Restricted muted amber to the thin "now" line, active focus/selection, and the primary Watch action; raised secondary/muted stone ink (`#b7b0a3`, `#938c7f`) so all body and metadata text clears 4.5:1 contrast.
- **Alignment & Defaults**: Locked padding/gaps to a strict 4px scale, added optical `+1px` right nudge on play glyphs, scoped `:hover` styles to `@media (hover: hover) and (pointer: fine)` to eliminate sticky touch hovers on iPad, added `touch-action: manipulation`, `user-select: none`, `env(safe-area-inset-*)` spacing, `scroll-padding` for sticky headers, and `16px` modal inputs to prevent iOS Safari zoom.
- **Copy**: Standardized headings, buttons, tabs, and labels to Title Case, shortened labels (**Watch**, **Import**, **Guide**, **Remove**, **Retry**), and removed em dashes and ellipses across the UI.
- **Motion**: Removed sluggish hover background and keyboard focus-ring transitions; retained fast `cubic-bezier(0.23, 1, 0.32, 1)` opacity easing for the auto-hiding player OSD.

---

## Session Record (2026-11-29)

Chronological log of work completed during initial prototype creation:

1. **Repository & Reference Inspection**
   - Confirmed `kevingsp/airloom-tv` started as an empty repository on `main`.
   - Reviewed `siloserver.org` to ground the restrained dark living-room visual direction while giving Airloom its own warm ivory, charcoal, and muted amber identity.
2. **Project Scaffolding & Demo Media Generation**
   - Scaffolded Vite + React 19 + TypeScript (`create-vite --template react-ts`) and installed `hls.js`.
   - Installed `ffmpeg` in the build environment and generated two lightweight static 720p H.264/AAC HLS demo streams (`public/demo/meridian/` and `public/demo/fieldwork/`, ~584 KB each) so demo playback exercises the real HLS pipeline offline and on Cloudflare Pages.
3. **Core Implementation & Multi-Platform TV Architecture**
   - Separated platform-agnostic domain logic (`src/core/`) from React components (`src/components/`) and browser playback (`src/player/hlsAdapter.ts`).
   - Added Samsung Tizen and Android TV remote key handling (`src/core/remoteKeys.ts`) and documented the multi-platform path across Samsung Tizen (`.wgt` web bundle), Android/Android TV (Kotlin + Compose + Media3), Apple TV (SwiftUI + AVPlayer), and Roku (BrightScript + SceneGraph).
   - Configured `.oxlintrc.json` to ignore binary MPEG-TS `.ts` media segments in `public/` and resolved all React compiler/hook lint warnings (`0 warnings, 0 errors`).
4. **iPad Browser Preview Adaptation**
   - After feedback that `localhost` could not be opened from an iPad browser, packaged a self-contained standalone HTML prototype artifact with zero external CDN dependencies, live animated demo footage canvas + WebAudio synthesis, and native Safari HLS support for imported M3U streams.
5. **Design Critique & NYshift Skills Cleanup**
   - Pulled the 44-skill design collection from `nyshift.com/skills` and audited the interface against `restraint`, `color`, `alignment`, `defaults`, `copy`, and `motion`.
   - Rebuilt tokens, layout chrome, EPG cells, mobile Now/Next rows, modal styling, and UI copy across both the React/TypeScript repo and the standalone iPad preview artifact.
   - Re-verified TypeScript compilation, Vite production build (`dist/`), and `oxlint` (`0 warnings, 0 errors`).
