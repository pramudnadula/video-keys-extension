#!/usr/bin/env bash
# Renders the Chrome Web Store screenshots and promo tiles into store/images/
# using headless Google Chrome. Designs live in store/src/*.html.
set -euo pipefail
cd "$(dirname "$0")/.."

CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
[[ -x "$CHROME" ]] || { echo "Set CHROME to your Chrome binary" >&2; exit 1; }

# Copies of the real popup and settings pages with a chrome.* stand-in, removed afterwards.
STUB='<script src="store/src/stub.js"></script><script src="shared.js"></script>'
sed "s|<script src=\"shared.js\"></script>|$STUB|" popup.html >_shot_popup.html
sed "s|<script src=\"shared.js\"></script>|$STUB|" options.html >_shot_options.html
trap 'rm -f _shot_popup.html _shot_options.html' EXIT

render() { # page width height output
  "$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --allow-file-access-from-files --blink-settings=preferredColorScheme=1 --force-prefers-reduced-motion --virtual-time-budget=3000 \
    --window-size="$2,$3" --screenshot="$PWD/store/images/$4" "file://$PWD/store/src/$1" >/dev/null 2>&1
  echo "  store/images/$4 ($2x$3)"
}

mkdir -p store/images
echo "Rendering:"
render shot-1.html 1280 800 screenshot-1-shortcuts.png
render shot-2.html 1280 800 screenshot-2-popup.png
render shot-3.html 1280 800 screenshot-3-settings.png
render promo-small.html 440 280 promo-small-440x280.png
render promo-marquee.html 1400 560 promo-marquee-1400x560.png
