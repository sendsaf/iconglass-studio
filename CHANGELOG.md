# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.2] - 2026-12-01

### Changed
- App icon: frosted white flute on a pale blue tile (the look of the Tinted Light rendition), replacing the gold-on-blue version from 0.3.1.

## [0.3.1] - 2026-12-01

### Changed
- New app icon: a champagne flute in Liquid Glass, made in Iconglass Studio from `assets/brand/app-icon.recipe.json` (source document: `assets/brand/app-icon.icon`). Replaces the icon, favicon and share image inherited from Liquid Composer.

## [0.3.0] - 2026-12-01

First public release of the fork.

### Added
- Mono appearance with Clear Light, Clear Dark, Tinted Light and Tinted Dark, and a Mono Options pop-over (light or dark, tinted, hue, saturation).
- watchOS platform: circular enclosure on the 1088 pt canvas, platform picker, Composition variants for watchOS.
- Liquid Glass on groups with Mode (Individual, Combined); Combined lights the group's glass layers as one shape.
- Chromatic shadow kind (`layer-color` in `.icon`).
- Variant model in the inspector: scope pop-up per section (current variant or All), "Vary for" a variant, sub-rows with remove, right-click Copy and Paste for a setting or a section.
- Number fields that evaluate expressions (`35*3`, `*2`) and step with the arrow keys.
- Fill None; gradient From and To handles on the canvas.
- Icon background fill: Automatic, Solid, Gradient, with Dark and Mono variants; `automatic-gradient` and `solid` in `.icon`.
- Image Replace in Composition.
- Document inspector with supported platforms.
- Canvas backdrops: light, dark, wallpaper, desktop wallpaper (Linux, GNOME), custom picture.
- Linux desktop app (Electron): frameless window, application menu, keyboard shortcuts, RPM, AppImage and tar.gz.
- Icon Composer window layout and macOS-style light and dark themes.

### Changed
- Live canvas renders at twice the display resolution and downsamples in halving steps to exact device pixels, removing stair-stepping on diagonal edges.
- Continuous pinch and Ctrl-scroll zoom up to 400 %, GPU-scaled during the gesture and re-rendered once after.
- Lower-resolution preview while a value is being dragged; appearance thumbnails defer until the drag ends.
- Selection outline reduced to a hairline outside the artwork, hidden while values change or a layer is dragged.
- Renamed the CLI, MCP server and in-page API to `iconglass-studio` and `window.iconglassStudio`.

### Removed
- Hosted (Vercel) MCP endpoint, privacy page and analytics from the upstream deployment.

## Pre-fork history

Earlier history is that of [Liquid Composer](https://github.com/frontedu/liquid-composer) and is preserved in this repository's Git log.

[Unreleased]: https://github.com/sendsaf/iconglass-studio/compare/v0.3.2...HEAD
[0.3.2]: https://github.com/sendsaf/iconglass-studio/releases/tag/v0.3.2
[0.3.1]: https://github.com/sendsaf/iconglass-studio/releases/tag/v0.3.1
[0.3.0]: https://github.com/sendsaf/iconglass-studio/releases/tag/v0.3.0
