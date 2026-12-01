<p align="center">
  <img src="public/icon-512.png" width="112" alt="Iconglass Studio app icon" />
</p>

<h1 align="center">Iconglass Studio</h1>

<p align="center">
  A Liquid Glass app icon editor for the web and Linux.<br />
  Layered artwork, per-appearance variants and <code>.icon</code> documents compatible with Apple Icon Composer.
</p>

<p align="center">
  <a href="https://github.com/sendsaf/iconglass-studio/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/sendsaf/iconglass-studio?sort=semver" /></a>
  <a href="https://github.com/sendsaf/iconglass-studio/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/sendsaf/iconglass-studio/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg" /></a>
</p>

---

Iconglass Studio renders Apple's Liquid Glass icon material in real time on a WebGL2 pipeline and edits the same document model as Icon Composer: groups of layers, glass properties per group, and value overrides per appearance (Default, Dark, Mono) and per platform (iOS · macOS, watchOS). Documents open and save as `.icon` packages, so a file made here builds in Xcode and reopens in Icon Composer.

It runs in any Chromium-based browser and as a native desktop app on Linux (RPM, AppImage, tarball). A Windows build target is configured but not yet supported.

> Iconglass Studio is an independent project. It is not affiliated with, endorsed by, or sponsored by Apple Inc. See [Trademarks](#trademarks).

## Contents

- [Features](#features)
- [Install](#install)
- [Build from source](#build-from-source)
- [Document compatibility](#document-compatibility)
- [Automation (CLI and MCP)](#automation-cli-and-mcp)
- [Architecture](#architecture)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Credits](#credits)
- [Trademarks](#trademarks)
- [License](#license)

## Features

**Document model**
- Layers and up to one level of groups, with reorder, rename, duplicate, show and hide, copy and paste style.
- Liquid Glass on the group: Mode (Individual or Combined), Specular (Off, Automatic, Inside, Outside), Blur, Refraction (strength and height pad), Translucency, Shadow (Neutral or Chromatic).
- Per-layer Effects switch, Opacity, Blend Mode and Fill (Automatic, None, Solid, Gradient with on-canvas From and To handles).
- Variants: every Color and Liquid Glass setting can vary for Dark and Mono; Composition (Visible, Image, Layout) can vary for watchOS. Each inspector section has an *All* scope that lists the customised values as sub-rows.
- Icon background: Automatic (derived gradient), Solid or Gradient, with its own Dark and Mono variants.

**Preview**
- Appearances: Default, Dark, and Mono with Clear Light, Clear Dark, Tinted Light and Tinted Dark (tint hue and saturation).
- Platforms: iOS · macOS squircle and watchOS circle on the 1088 pt watch canvas.
- Canvas backdrops: light, dark, built-in wallpaper, your desktop wallpaper (Linux, GNOME) or any picture.
- Apple icon grid (light or dark lines), snap guides, continuous trackpad zoom up to 400 %.

**Output**
- `.icon` open and save, with Dark specializations, group lighting and shadow kinds.
- PNG at 256 to 4096 px, JPEG, PNG without the chiclet, all appearances as a ZIP, copy to clipboard.

**Editing**
- Undo and redo, arrow-key nudge, number fields that accept expressions (`35*3`, `*2`), right-click Copy and Paste for a setting or a whole section, autosave.

The full feature list, with its parity status against Icon Composer, is in [docs/parity.md](docs/parity.md).

## Install

### Fedora, RHEL and derivatives

Download `iconglass-studio-<version>-1.x86_64.rpm` from the [latest release](https://github.com/sendsaf/iconglass-studio/releases/latest), then:

```sh
sudo dnf install ./iconglass-studio-*.rpm
```

Update by installing the newer RPM the same way (`sudo dnf upgrade ./iconglass-studio-*.rpm`). Remove with `sudo dnf remove iconglass-studio`.

### Any x86_64 Linux

Download `Iconglass-Studio-<version>-x86_64.AppImage`, make it executable and run it:

```sh
chmod +x Iconglass-Studio-*.AppImage
./Iconglass-Studio-*.AppImage
```

AppImages need FUSE 2 (`fuse-libs` on Fedora, `libfuse2` on Debian and Ubuntu). Without it, run with `--appimage-extract-and-run`. A plain `.tar.gz` is also published.

### Browser

Build the web app (below) and serve `dist/`. Chrome, Edge and other Chromium browsers can install it as an app from the address bar.

## Build from source

Requirements: Node.js 22.12 or later. Linux packages also need `rpm-build` for the RPM target.

```sh
npm ci
npm run dev            # web app with hot reload
npm run build          # type-check and production web build in dist/
npm run desktop        # build, then launch the desktop shell
npm run dist:linux     # AppImage, tar.gz and RPM in release/
```

## Document compatibility

`.icon` is the package format Icon Composer writes: an `icon.json` manifest plus an `Assets/` folder. Apple does not publish the schema; Iconglass Studio follows the empirically documented model in [peterpoliwoda/icon-composer-template](https://github.com/peterpoliwoda/icon-composer-template).

| Area | Read | Write |
|---|---|---|
| Groups, layers, order, names, images (SVG, PNG, JPEG) | Yes | Yes |
| Fill: solid, linear gradient, automatic gradient | Yes | Yes |
| Group glass: lighting, specular, blur material, translucency, shadow kind and opacity, refractivity | Yes | Yes |
| Dark specializations for layer fill, opacity, hidden | Yes | Yes |
| Mono, tinted and watchOS specializations | Not yet | Not yet |
| Supported platforms (Document inspector) | Not yet | Fixed value (iOS, macOS, watchOS) |

Documents that use refraction or Inside/Outside specular need Xcode 27, as Icon Composer 2 writes them; others also open in Xcode 26.

## Automation (CLI and MCP)

The `iconglass-studio` CLI renders icons from a JSON recipe in headless Chrome and exposes the same operations as a local Model Context Protocol server.

```sh
npx iconglass-studio validate icon.json
npx iconglass-studio apply icon.json --out out/
npx iconglass-studio mcp            # stdio MCP server for agents
```

In the app, the same API is available as `window.iconglassStudio` (`apply`, `update`, `render`, `export`, `load`, `state`, `schema`). See [skills/iconglass-studio/SKILL.md](skills/iconglass-studio/SKILL.md) for the recipe format.

## Architecture

| Path | Responsibility |
|---|---|
| `src/engine/IconRenderer.ts` | Compositing: layer content, groups, Combined lighting, shadows, chiclet highlights, Clear and Tinted passes, mask and feather |
| `src/engine/LiquidGlass.ts`, `src/engine/shaders/` | WebGL2 glass: jump-flood signed distance field, refraction, specular, dispersion, frost |
| `src/engine/appearance.ts` | Resolves a layer for an appearance (Default, Dark, Mono) |
| `src/engine/IconDocument.ts` | `.icon` reader and writer |
| `src/store/` | Document state (nanostores), undo history, autosave (localStorage and IndexedDB) |
| `src/components/inspector/` | Appearance inspector: scope pop-ups, variant sub-rows, settings |
| `desktop/` | Electron shell: frameless window, app menu, `app://` file protocol, wallpaper bridge |
| `packaging/` | RPM spec and build script |
| `scripts/agent/` | CLI and MCP server |

## Roadmap

Open parity items are tracked in [docs/parity.md](docs/parity.md). Product directions beyond app icons are analysed in the [feature-expansion case study](https://sendsaf.github.io/iconglass-studio/case-studies/feature-expansion.html) ([Markdown](docs/case-studies/feature-expansion.md)).

## Contributing

Bug reports and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. Security issues go through [SECURITY.md](SECURITY.md), not public issues.

## Credits

Iconglass Studio is a fork of [Liquid Composer](https://github.com/frontedu/liquid-composer) by Eddu, released under the MIT License. The rendering engine, document model and `.icon` support originate there. See [NOTICE](NOTICE) for third-party components.

## Trademarks

Apple, Icon Composer, Liquid Glass, Xcode, iOS, iPadOS, macOS and watchOS are trademarks of Apple Inc., registered in the U.S. and other countries and regions. They are used here only to describe compatibility. Iconglass Studio is not affiliated with or endorsed by Apple Inc. No Apple artwork, fonts or source code are included in this repository.

## License

[MIT](LICENSE)
