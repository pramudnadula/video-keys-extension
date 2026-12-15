#!/usr/bin/env bash
# Builds the Chrome Web Store upload: dist/video-keys-<version>.zip
# Only the files the extension needs at runtime go in the zip.
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION=$(python3 -c "import json;print(json.load(open('manifest.json'))['version'])")
OUT="dist/video-keys-$VERSION.zip"

FILES=(
  manifest.json
  background.js
  shared.js
  content.js content.css
  popup.html popup.css popup.js
  options.html options.css options.js
  ui.css
  icons/icon16.png icons/icon32.png icons/icon48.png icons/icon128.png
)

# Every file the manifest or pages point at must exist.
for f in "${FILES[@]}"; do
  [[ -f "$f" ]] || { echo "Missing: $f" >&2; exit 1; }
done
python3 -m json.tool manifest.json >/dev/null || { echo "manifest.json is not valid JSON" >&2; exit 1; }
if command -v node >/dev/null; then
  for f in background.js shared.js content.js popup.js options.js; do node --check "$f"; done
fi

mkdir -p dist
rm -f "$OUT"
zip -q -X "$OUT" "${FILES[@]}"
echo "Built $OUT ($(du -h "$OUT" | cut -f1))"
unzip -l "$OUT" | tail -n +4 | sed '$d' | sed '$d' | awk '{print "  " $4}'
