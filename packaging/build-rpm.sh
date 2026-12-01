#!/usr/bin/env bash
# Builds release/iconglass-studio-<version>-1.<dist>.x86_64.rpm from release/linux-unpacked.
# Needs rpmbuild (Fedora: rpm-build). Run `npm run dist:linux` first, or this script runs electron-builder for you.
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(node -p "require('./package.json').version")
if [ ! -x release/linux-unpacked/iconglass-studio ]; then
  npm run build
  npx electron-builder --linux dir
fi
TOP=$(mktemp -d)
trap 'rm -rf "$TOP"' EXIT
rpmbuild -bb packaging/iconglass-studio.spec \
  --define "_topdir $TOP" \
  --define "app_version $VERSION" \
  --define "app_dir $PWD/release/linux-unpacked" \
  --define "app_icon $PWD/public/icon-512.png" \
  --quiet
cp "$TOP"/RPMS/x86_64/*.rpm release/
ls -la release/*.rpm
