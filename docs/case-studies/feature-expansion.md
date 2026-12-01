# Feature expansion: where Iconglass Studio goes after Icon Composer parity

Status: proposal · Author: Muhammed Safwan Thottoli · Date: 2026-12-01

## Summary

Iconglass Studio's core asset is a real-time Liquid Glass renderer driven by a layered, variant-aware document model with a file format (`.icon`) that Xcode consumes. Icon Composer uses the same model only to produce Apple app icons. The renderer and document model are not icon-specific.

This study looks at five expansion directions, checks each against existing products and what they charge, and recommends a sequence:

1. **Multi-platform icon pipeline** (recommended first). One document exports Apple, Android adaptive and themed, Windows, PWA and favicon assets.
2. **Marketing renders and motion** (second). Hero stills, App Store and social formats, and short light-sweep animations from the same document.
3. **Headless pipeline** (third, low cost). CLI and GitHub Action so icons are built in CI from the `.icon` source.
4. **Glass brand marks** (exploratory). Logo lock-ups and wordmarks with the same material.
5. **Glass UI components** (not recommended). Figma now ships a native Glass effect, and free open-source React libraries exist.

Evidence limits: the market data below is prices and feature lists from public pages. It does not include usage or revenue numbers for any competitor, so it shows what is offered and charged, not proven demand. Demand needs validating with users before each phase is funded.

## 1. Current capability

| Capability | State |
|---|---|
| Layered document (groups, layers, order, blend, opacity, fill) | Shipped |
| Liquid Glass material (specular, refraction, blur, translucency, shadow, Combined lighting) | Shipped |
| Variants by appearance (Default, Dark, Mono) and platform (iOS·macOS, watchOS) | Shipped in the editor; `.icon` writes Dark only |
| Rendering: Default, Dark, Clear, Tinted; squircle and circle enclosures | Shipped |
| Output: `.icon`, PNG 256 to 4096, JPEG, ZIP of appearances | Shipped |
| Automation: recipe JSON, CLI, local MCP server, in-page API | Shipped (inherited from Liquid Composer) |
| Platforms: web, Linux desktop | Shipped; Windows configured, untested |

The differentiators that are hard to copy are the material renderer and the variant model. Export targets and automation are comparatively cheap to add on top.

## 2. Market scan

| Product | Category | What it does | Price | Source |
|---|---|---|---|---|
| Apple Icon Composer | Icon editor | Layered Liquid Glass icons, `.icon` for Xcode; macOS only | Free | [developer.apple.com/icon-composer](https://developer.apple.com/icon-composer/) |
| Liquid Composer | Icon editor (web) | Upstream of this project | Free, MIT | [github.com/frontedu/liquid-composer](https://github.com/frontedu/liquid-composer) |
| Icon Kitchen, MakeAppIcon, appicon.co | Icon resizers | Export size sets from a finished master; no design or material | Free | [IconikAI comparison](https://www.iconikai.com/blog/app-icon-generator-guide-2026) |
| IconikAI, App Icon Kitchen | AI icon generators | Generate a master icon from a prompt, then export sizes | Free tier, pay-as-you-go or credits | [iconikai.com](https://www.iconikai.com/blog/app-icon-designer-ai-vs-hiring-2026), [appiconkitchen.com](https://www.appiconkitchen.com/) |
| Figma Glass effect | UI design tool feature | Native glass effect on frames, out of beta | Included in Figma plans | [Figma forum announcement](https://forum.figma.com/product-updates-3/glass-is-officially-out-of-beta-50185) |
| Figma "Liquid Glass" plugins | UI design plugin | Refraction, aberration and blur layers in Figma | Free | [Figma Community](https://www.figma.com/community/plugin/1513987776905738207/liquid-glass), [figma-liquid-glass](https://github.com/prabinpebam/figma-liquid-glass) |
| liquid-glass (bilalgursen) | React component library | WebGL2 glass buttons, tabs, menus, dialogs | Free, MIT | [github.com/bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) |
| Spline | 3D and material design (web) | Real-time 3D scenes and materials, web and native export | Free; Hobby $12, Pro $25, Max $60 per seat per month | [spline.design/pricing](https://spline.design/pricing), [plan summary](https://intheworldofai.com/p/spline) |

What the scan shows:

- **Icon export is commoditised.** Resizers are free and well known, so size export is a feature, not a product.
- **Icon generation is crowded with AI tools** that sell on credits. None of the listed tools models material, layers or appearances; they output a flat master.
- **Glass for UI is now covered at the platform level.** Figma's native Glass effect and free plugins and libraries cover designers and front-end engineers.
- **Paid creative tools charge for rendering and export of rich material** (Spline from $12 per seat per month), not for resizing.

## 3. Directions

### 3.1 Multi-platform icon pipeline

**Job to be done:** ship one app's icon to every store and runtime from a single source, with each platform's own layer and theme rules.

| Target | Platform rule | Fit with the current model |
|---|---|---|
| Android adaptive icon | Separate foreground and background layers on a 108 dp canvas, 72 dp safe zone, launcher masks ([Android docs](https://developer.android.com/develop/ui/views/launch/icon_design_adaptive)) | Direct: groups map to foreground and background |
| Android themed icon | Monochrome layer the launcher tints from the wallpaper (Android 13 and later, same page) | Direct: Mono variant |
| Windows | `.ico` with 16 to 256 px images; app list and taskbar tiles | Export only |
| Web: PWA manifest and favicons | Maskable icons with a safe zone ([web.dev maskable icons](https://web.dev/articles/maskable-icon)), `favicon.ico`, `apple-touch-icon` | Export only |
| macOS legacy `.icns` and iOS asset catalogue | Pre-Liquid-Glass deployment targets | Export only |

**Why first:** it serves the same user and the same file, and every target either maps to existing concepts (layers, Mono) or is a plain export. No tool in the scan exports material-aware, per-platform layered icons from one source, and Icon Composer stops at Apple platforms. (Unconfirmed: whether paid tools outside this scan do. Check before positioning on it.)

**Scope:** export presets per platform, a platform preview for each (Android masks: circle, squircle, rounded square, teardrop), and a "platform" axis in the variant model for Android, so a layer can move or resize for Android only, the way Composition already varies for watchOS.

**Risk:** Android themed icons need a single-colour artwork that reads at small sizes. The Mono variant must become a real editable variant, not only a preview.

### 3.2 Marketing renders and motion

**Job to be done:** produce launch visuals of the icon (App Store feature graphics, social posts, landing-page heroes, pitch-deck slides) that match the shipped icon exactly.

- Stills: large renders at fixed aspect ratios (1:1, 4:5, 16:9, 9:16), on a chosen backdrop, with depth of field and a floor shadow.
- Motion: the light angle already drives the specular and refraction live. A timeline of light angle, tilt and zoom exported as MP4 or WebM gives the light-sweep shots Apple uses on its own product pages.
- Transparent PNG sequences for compositing in video editors.

**Why second:** it reuses the renderer as-is, and the comparable paid category (material and 3D rendering, for example Spline) charges for exactly this kind of export. It also gives the open-source project visible output that people share.

**Risk:** video encoding in the browser (WebCodecs) and long renders need care on low-memory machines. Export must render in chunks that can resume.

### 3.3 Headless pipeline

**Job to be done:** keep the `.icon` file in the repository as the single source and generate every icon asset in CI, so icons never drift from the source.

- `iconglass-studio export App.icon --targets ios,android,web,windows --out build/icons`
- A GitHub Action wrapping the CLI.
- A deterministic render mode, so outputs are byte-stable for caching and review diffs.

**Why third:** most of it exists (recipe, CLI, MCP). It becomes much more useful once 3.1 adds non-Apple targets.

### 3.4 Glass brand marks (exploratory)

Apply the material to logo lock-ups and wordmarks: a non-square canvas, text layers converted to outlines, and export to SVG plus raster. This overlaps with general vector tools. It is worth a prototype only if user interviews show designers want brand-mark renders that stay in sync with the app icon.

### 3.5 Glass UI components (not recommended)

Exporting glass buttons, widgets and panels as CSS or WebGL components competes with Figma's included Glass effect and with free MIT libraries. There is no defensible position here, so it stays out of scope.

## 4. Prioritisation

Scores are the author's judgement on a 1 to 5 scale, not measured data. Reach is how many existing users the change serves, and Effort is engineering cost (higher means more work).

| Direction | Reach | Fit with renderer and model | Differentiation vs. scan | Effort | Decision |
|---|---|---|---|---|---|
| 3.1 Multi-platform icon pipeline | 5 | 5 | 4 | 3 | Build first |
| 3.2 Marketing renders and motion | 4 | 5 | 3 | 3 | Build second |
| 3.3 Headless pipeline | 3 | 5 | 3 | 1 | Build alongside 3.1 |
| 3.4 Glass brand marks | 2 | 3 | 2 | 3 | Prototype after interviews |
| 3.5 Glass UI components | 3 | 2 | 1 | 4 | Out of scope |

## 5. Plan

| Phase | Deliverables | Exit criteria |
|---|---|---|
| 0. Parity | Remaining items in [parity.md](../parity.md), complete `.icon` specializations | Every parity item ticked; round-trip tests for each specialization kind |
| 1. Pipeline | Android adaptive and themed export with mask previews, Windows `.ico`, PWA and favicon set, legacy `.icns`; Android platform variants; CLI `export --targets` and a GitHub Action | One document builds a working icon set in Xcode, Android Studio and a PWA manifest validator |
| 2. Renders | Aspect-ratio presets, backdrops, light and tilt timeline, MP4, WebM and PNG-sequence export | A 6-second light-sweep renders without frame drops on an 8 GB machine |
| 3. Validate brand marks | Prototype, plus five designer interviews | Go or no-go recorded with interview notes |

## 6. Open questions

- Which user segment is primary: indie developers shipping their own apps, or designers delivering icons to clients? The answer changes whether the pipeline (3.1, 3.3) or the renders (3.2) come first.
- Should Android variants live in the same `.icon` package (as a sidecar file Xcode ignores) or in a separate project file? A sidecar keeps one source of truth, but needs testing to confirm Xcode ignores unknown files in the package.
- Distribution: Flathub would reach far more Linux users than release assets do, but needs a Flatpak manifest and review.
