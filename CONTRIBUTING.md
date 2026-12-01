# Contributing

Thanks for taking the time to contribute.

## Before you start

- Search [existing issues](https://github.com/sendsaf/iconglass-studio/issues) first.
- For anything larger than a bug fix, open an issue to agree on the approach before writing code.
- Behaviour should match Apple Icon Composer wherever Icon Composer defines it. When it does not, say so in the pull request and explain the choice. The parity list is [docs/parity.md](docs/parity.md).

## Development

```sh
npm ci
npm run dev         # web app on http://localhost:5173
npm run typecheck
npm run build
npm run desktop     # Electron shell against the production build
```

The renderer needs WebGL2. Without it the app falls back to Canvas 2D, which has no refraction or blur, so check visual changes in a GPU-backed browser.

## Pull requests

- One logical change per pull request. Keep refactors separate from behaviour changes.
- Use [Conventional Commits](https://www.conventionalcommits.org/) for titles: `feat:`, `fix:`, `perf:`, `refactor:`, `docs:`, `build:`, `ci:`.
- Include before and after screenshots for any visual change, in light and dark.
- `.icon` changes: attach a sample document and state which Xcode and Icon Composer versions it was checked against.
- Add an entry under `Unreleased` in [CHANGELOG.md](CHANGELOG.md).
- CI must pass (type-check and production build).

## Code style

- TypeScript strict mode, React function components, nanostores for shared state.
- Theme colours come from the CSS variables in `src/styles/apple.css`; do not hard-code colours in components.
- Comments explain why, not what.

## Releases

Maintainers tag `vX.Y.Z` on `main`. The release workflow builds the AppImage, tar.gz and RPM and attaches them to a GitHub release with notes from the changelog.

## Licence

By contributing you agree that your contributions are licensed under the [MIT License](LICENSE).
