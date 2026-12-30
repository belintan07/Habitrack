# HABITRACK — Brand Guide

## Brand Concept
An original geometric emblem built around a bold stylized numeral **“7”** — representing the signature 7-day discipline streak — formed from ascending habit-streak bars, a diagonal Elite Red spine, a minimal flexed-athlete silhouette, and a Gold apex node. Contains no real person's name, face, photo, club crest, or sponsor mark.

## Color Palette

| Token | Name | Hex | Primary Usage | Measured Contrast on `#0D0D0F` |
| --- | --- | --- | --- | --- |
| `eliteRed` | Elite Red | `#C8102E` | Primary buttons (`#F5E6D3` text = `4.80:1` AA), streak fills, diagonal mark | `3.30:1` (AA UI / large display) |
| `deepRed` | Deep Red | `#8B0A1E` | Gradients, hover presses, bar depth | Gradient / surface companion |
| `cream` | Cream | `#F5E6D3` | Primary body & display text on dark | `15.85:1` (AAA) |
| `charcoal` | Charcoal | `#0D0D0F` | Default dark performance canvas | Base |
| `gold` | Championship Gold | `#D4AF37` | 7-day streak badge (`#0D0D0F` text = `9.23:1`), levels, achievements | `9.23:1` (AAA) |

## Typography
- **Display / Headings**: `Bebas Neue` or `Oswald` (uppercase, tight line height, subtle letter spacing)
- **Body / UI**: `Inter` (400 / 500 / 600 / 700)
- **Numeric Telemetry**: `tabular-nums` for streaks, timers, reps, macros, and body metrics

## Logo Files
- `logo-full.svg` — Horizontal mark + `HABITRACK` wordmark + subtitle (desktop headers, landing hero, docs)
- `logo-mark.svg` — Standalone emblem (app icons, mobile headers, loading states)
- `logo-mono.svg` — Single-color mark using `currentColor` (print, watermarks, merchandise)
- `favicon.svg` + `icon-16.png`, `icon-32.png`, `icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`
- `og-image.png` (`1200×630`) and `splash-screen.png` (`1080×1920`)

## Clear Space & Minimum Size
- **Clear space**: Maintain at least `1x` padding around the mark where `x` equals the width of one ascending streak bar (`~10%` of mark width).
- **Minimum size**:
  - `logo-mark.svg`: `16×16 px` (use `favicon.svg` below `24 px`)
  - `logo-full.svg`: `140 px` wide on screen

## Dos & Don'ts
- **Do** place `logo-full.svg` on Charcoal (`#0D0D0F`) or Deep Red gradient backgrounds with crisp cream contrast.
- **Do** keep `icon-maskable-512.png` inside its centered 66% safe zone so Android adaptive icon masks never clip the apex node.
- **Do not** stretch, skew, rotate, add heavy drop shadows, or recolor the mark outside the approved palette.
- **Do not** combine the mark with third-party crests, real-athlete imagery, or sponsor logos.
