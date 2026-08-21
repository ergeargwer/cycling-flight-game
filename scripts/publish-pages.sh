#!/usr/bin/env bash
# 建置網頁版並推到 gh-pages（不需 workflow 權限）
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

export VITE_BASE="${VITE_BASE:-/cycling-flight-game/}"
npm run build:web
rm -rf dist/assets/era-flugtag/_work
touch dist/.nojekyll
cp dist/index.html dist/404.html

WORK="$(mktemp -d)"
cleanup() { rm -rf "$WORK"; }
trap cleanup EXIT

cp -a dist/. "$WORK/"
git -C "$WORK" init -q
git -C "$WORK" checkout -b gh-pages
git -C "$WORK" add -A
git -C "$WORK" -c user.name="$(git config user.name)" -c user.email="$(git config user.email)" \
  commit -m "Pages 0.1.0 模擬功率網頁版"
git -C "$WORK" remote add origin "$(git remote get-url origin)"
git -C "$WORK" push -f origin gh-pages
echo "已推送 gh-pages"
