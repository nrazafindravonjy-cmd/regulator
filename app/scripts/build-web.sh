#!/usr/bin/env bash
# Construit la version web installable (iPhone : Safari > Partager > Sur l’écran d’accueil) dans api/public/app.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist-web ../api/public/app
WEB_BASE=/app npx expo export --platform web --output-dir dist-web
mkdir -p ../api/public && cp -r dist-web ../api/public/app
python3 scripts/pwa.py ../api/public/app assets/icon.png
rm -rf dist-web
