# Brand assets

The Iconglass Studio app icon is made in Iconglass Studio.

- `app-icon.recipe.json` is the source recipe. Rebuild with `node scripts/agent/cli.mjs apply assets/brand/app-icon.recipe.json --gpu --out out/`. Use `--gpu`: the SwiftShader path falls back to Canvas 2D at 2048 px.
- `app-icon.icon` is the same icon as an Icon Composer document.
- `public/icon-*.png`, `public/favicon.png` and `public/og-image.png` are exported from it.
