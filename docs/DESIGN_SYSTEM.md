# Airloom Design System

This document defines the visual language, interaction rules, and component patterns for Airloom across Web, iPad, Phone, Samsung Tizen, Android TV, Apple TV, and Roku. Every screen, control, and future native client should follow these principles so the app reads as one cohesive instrument.

---

## 1. Visual Philosophy

Airloom is built for a dark living room, answering one question cleanly: **"What's on now?"**

- **Restraint over ornament**: No decorative background glows, no purple-on-dark gradients, no stacked badge clutter, no permanent search chrome in the header, and no footer cheat-sheets. Every surface and label earns its pixel.
- **Hardware-grade dark surfaces**: Surfaces step upward by luminance (`#0C0C0B` -> `#131311` -> `#181816` -> `#22211D` -> `#272520`) rather than muddy grey shadows.
- **Tactile dark bevels**: Raised controls use a whisper-thin `1px` top specular rim (`inset 0 1px 0 rgba(244, 239, 230, 0.055)`), a `0.5px` Retina edge hairline, and a tight black drop shadow (`0 1px 2px rgba(0, 0, 0, 0.52)`), giving buttons and badges physical weight on dark glass.
- **Warm ivory + single muted amber accent**: Warm ivory (`#F4EFE6`) carries the wordmark and primary titles. Muted brushed amber (`#C99951` / `#D9AA61`) is reserved strictly for four roles:
  1. Active keyboard/remote focus
  2. The thin vertical "now" line and elapsed program wash
  3. The active channel number tile and row rail
  4. The primary **Watch** action and `ON AIR` plate

---

## 2. Color & Contrast Tokens

Defined in [`src/styles/tokens.css`](../src/styles/tokens.css). All body, secondary, and metadata ink clears **4.5:1** contrast against its background; all interactive control edges clear **3:1**.

| Role | Token | Value | Use |
| --- | --- | --- | --- |
| Canvas | `--surface-canvas` | `#0C0C0B` | App shell, top bar, channel rail, EPG bed |
| Panel | `--surface-panel` | `#131311` | Right preview inspector, modals, floating notch results |
| Cell | `--surface-cell` | `#181816` | Inactive program cells, channel number badges, secondary controls |
| Airing Cell | `--surface-cell-airing` | `#1D1C19` | Currently airing program cells |
| Raised | `--surface-raised` | `#22211D` | Hovered cells, docked notch bar, secondary watch button |
| Focus | `--surface-focus` | `#272520` | Focused EPG program cell, selected search result |
| Ivory Ink | `--text-ivory` | `#F4EFE6` | Wordmark, headings, program titles, active tabs |
| Primary Ink | `--text-primary` | `#EAE4D8` | Descriptions, primary control labels |
| Secondary Ink | `--text-secondary` | `#B7B0A3` | Time windows, metadata, inactive controls |
| Muted Ink | `--text-muted` | `#938C7F` | Channel numbers, subtle subtitles, column headers (clears 4.5:1 on `#0C0C0B` and `#181816`) |
| Accent | `--accent` / `--accent-bright` | `#C99951` / `#D9AA61` | Focus ring, "now" line, elapsed wash, Watch CTA, active row rail |
| Error | `--danger-text` | `#E39280` | Errors and destructive actions only |

### Scrim Rule

Text placed over artwork or video (the 16:9 preview stage title and player OSD) always sits over a dark gradient scrim (`rgba(12, 12, 11, 0.88)` at the text edge) so legibility never depends on artwork brightness.

---

## 3. Typography & Spacing

- **Primary Sans**: `DM Sans` (web) / system humanist sans (`SF Pro Display`, `Segoe UI`, `Roboto`) for 10-foot living-room legibility.
- **Tabular Monospace**: `JetBrains Mono` / `SF Mono` with `font-variant-numeric: tabular-nums` on every clock, time slot, duration, and channel number so digits never jitter.
- **Minimum Living-Room Scale**: Channel names and program titles stay at `15px–16px` (`0.9375rem–1rem`), preview titles at `22px–26px`, and modal inputs at `16px` (`1rem`) to prevent iOS Safari auto-zoom.
- **Wrapping**: Headings use `text-wrap: balance`; descriptions use `text-wrap: pretty`.
- **4px Grid**: Every padding, margin, and gap is a multiple of `4px` (`--space-1` through `--space-10`).
- **Concentric Radii**: `4px` (`--radius-sm`) for EPG cells and number tiles, `8px` (`--radius-md`) for buttons and inputs, `12px` (`--radius-lg`) for modals and floating sheets.
- **Optical Adjustments**: Triangular play glyphs nudge `+1px` right (`--play-nudge: 1px`) to read optically centered.

---

## 4. Layout Architecture & Breakpoints

- **Desktop / TV / iPad Landscape (`>= 960px`)**:
  - **OLED Top Bar (`64px`)**: Left `Airloom` wordmark + three interwoven broadcast lines mark; centered borderless navigation (`All Channels`, `Favorites`, or imported playlist tabs) with a `2px` top amber pip on the active tab; right compact date + live clock, `Now`, and `Import`.
  - **2-Pane Split Workspace**: Left/center scrollable horizontal EPG grid (`1fr`) paired with a right **Preview Inspector** (`328px–432px`) featuring a 16:9 editorial artwork stage, `ON AIR` plate, title over scrim, category kicker, local time window, one-sentence description, Up Next line, and **Watch** / **Favorite** actions.
  - **Bottom Quick Channel Jump Notch**: Compact bottom-docked tab (`Jump to Channel /`) that expands in place into a live channel/show search sheet for large M3U playlists without cluttering the header.
- **Tablet Portrait (`768px–959px`)**:
  - Preview inspector folds horizontally above the EPG grid (compact 16:9 artwork thumbnail on the left, title/description/Watch on the right) so the horizontal timeline keeps full width.
- **Phone (`< 768px`)**:
  - Automatically switches to a hairline-divided vertical **Now / Next** list (no nested cards-in-cards) with `44px+` touch hit targets.

---

## 5. Signature EPG & Player Patterns

- **Active Channel Rail**: Focused channel rows show a `3px` muted-amber bar on the left edge and illuminate the square channel number tile (`101`) in amber with dark ink.
- **Elapsed-up-to-Now Wash**: Airing program cells show a subtle horizontal amber wash strictly from program start to the vertical "now" line (`rgba(201, 153, 81, 0.24)` when focused), letting viewers read progress at a glance from across the room.
- **Precision Time Ruler**: 30-minute time labels with `10px` major ticks and `5px` 15-minute minor ticks, crossed by a `1.5px` muted-amber "now" line topped by a small downward pointer pip.
- **Filled-Track Volume Slider**: Custom `4px` rounded track with live muted-amber fill (`--slider-pct`) and a `14px` warm ivory thumb.
- **Quiet Inline Notices**: Schedule cues and validation errors render as a single calm line with a `6px` status dot and bold lead-in (`Not airing yet.`, `Import failed.`) rather than heavy boxed alert banners.

---

## 6. Motion, Touch & Navigation Rules

- **Hover vs. Press**: Hover color changes are instant (`0ms`). Button presses use a crisp `transform: scale(0.97)` over `150ms cubic-bezier(0.23, 1, 0.32, 1)`.
- **Touch-Safe Hovers**: All `:hover` rules are wrapped in `@media (hover: hover) and (pointer: fine)` so iPad and phone taps never leave sticky hover states.
- **No Shell Rubber-Banding**: `html { overscroll-behavior: none; }`, `height: 100dvh`, `env(safe-area-inset-*)`, `touch-action: manipulation`, and `user-select: none` on controls.
- **Strict Roving Focus & Restoration**:
  - `↑↓←→` navigate the EPG with time-anchored vertical row movement and zero focus-ring lag.
  - `Enter` opens the player on currently airing programs (and `Schedule unavailable` live streams).
  - `Escape` / TV Back (`10009` on Tizen, Back on Android TV) closes overlays and restores focus and scroll position to the exact cell that opened the player.
  - `/` opens the bottom **Jump to Channel** notch; `F` toggles Favorite; `N` jumps back to Now.

---

## 7. Copy Rules

- **Title Case** on all headings, tabs, buttons, and labels (`All Channels`, `Import Playlist`, `Demo Footage`, `Watch Live`, `Jump to Channel`).
- **Fewest Words**: Prefer `Watch`, `Import`, `Guide`, `Remove`, `Retry` over verbose phrases.
- **No Em Dashes or Ellipses** in UI chrome or status text (use middle dots `·`, commas, or full stops; ellipsis allowed only in search input placeholders).
- **Plain Language**: Never surface internal IDs or raw codec/HTTP codes without a human explanation and next step.
