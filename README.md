<p align="center"><img src="icons/icon128.png" width="96" height="96" alt="Video Keys icon"></p>

# Video Keys

**Keyboard shortcuts for any video on the web: play/pause, skip 10 seconds, volume, mute, speed and fullscreen.**

Many video sites have players with broken, tiny or missing controls, or players buried inside iframes
where your keyboard does nothing. Video Keys gives every HTML5 video the same familiar shortcuts,
without changing how the page looks.

## Features

- ⌨️ **Familiar shortcuts** (Space, K, J, L, arrows, F, M) on any site with an HTML5 `<video>`
- 🪟 **Works inside iframes**: key presses on the page are passed to the player inside embedded frames, so you don't have to click the player first
- 💬 **On-screen feedback**: a small message shows what happened ("⏩ +10s 12:34", "🔊 80%")
- 🖥️ **Fullscreen** that presses the player's own fullscreen button when it has one (so YouTube and similar players keep their controls), and works for players inside iframes
- ✍️ **Stays out of your way** while you type in search boxes and forms
- ⏭️ **Long skip**: hold Option (Mac) or Alt (Windows) with a skip key to jump further, 1 minute by default. You can use Shift instead.
- ⚙️ **Settings page**: set any skip time and long-skip time (1 s to 1 hour), the volume step, change any shortcut, turn on-screen messages and number keys on or off
- 🧩 **Toolbar popup**: turn it off for the current site or everywhere, and see your shortcuts at a glance
- 🚫 **Per-site off switch**: keep sites like YouTube on their own shortcuts (an "OFF" badge shows where it's off)
- ☁️ **Settings sync** across your Chrome browsers when you're signed in
- 🌗 **Light and dark mode**
- 🔒 **Private**: no tracking, no network requests, no data collected

## Keyboard shortcuts

These are the defaults. Every shortcut can be changed in **Settings**.

| Key | Action |
|---|---|
| `Space` or `K` | Play / pause |
| `→` or `L` | Skip forward (10 s by default) |
| `←` or `J` | Skip back (10 s by default) |
| `Option ⌥` + `←`/`→` (Mac) · `Alt` + `←`/`→` (Windows, Linux) | Long skip back / forward (1 minute by default) |
| `↑` / `↓` | Volume up / down (10% by default) |
| `M` | Mute / unmute |
| `F` | Fullscreen on / off (`Esc` also exits) |
| `]` or `>` | Faster (+0.25x) |
| `[` or `<` | Slower (−0.25x) |
| `=` | Normal speed |
| `0`–`9` | Jump to 0%–90% of the video |

## Install

### From source (developer mode)

1. Download this repository (**Code → Download ZIP**, then unzip) or clone it:
   ```bash
   git clone https://github.com/pramudnadula/video-keys-extension.git
   ```
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the `video-keys-extension` folder.
5. Pin **Video Keys** to the toolbar. Click the icon to open the popup, and **Settings** for more options.

Works in Chrome and other Chromium browsers (Edge, Brave, Opera, Arc).

### Chrome Web Store

Coming soon. The listing text, images and a publishing checklist are in [`store/`](store/PUBLISHING.md).

## How it works

- `content.js` runs in every frame of the page. When you press a shortcut, the frame that receives the key controls its own video, or passes the command down to its iframes until the frame holding the video handles it.
- Browsers only allow fullscreen right after a user action, so the frame that got the key press puts the player's iframe into fullscreen, and the player inside is stretched to fill the screen.
- Settings live in `chrome.storage.sync`. Every frame reloads them as soon as they change, so there's no need to refresh the page after changing a setting.
- `background.js` only sets the "OFF" badge on tabs where the extension is switched off.

```
manifest.json               Extension manifest (Manifest V3)
shared.js                   Default settings, shortcut list, load/save helpers
content.js / content.css    Shortcuts, video detection, iframe relay, on-screen messages
popup.html / .css / .js     Toolbar popup
options.html / .css / .js   Settings page
ui.css                      Shared styles for popup and settings (light + dark)
background.js               "OFF" badge per tab
icons/                      Icon source (icon.svg) and PNG sizes
scripts/build.sh            Builds the Web Store upload zip into dist/
scripts/make-store-images.sh  Renders store screenshots and promo tiles
store/                      Listing text, images and publishing checklist
PRIVACY.md                  Privacy policy
```

## Build

```bash
./scripts/build.sh               # dist/video-keys-<version>.zip for the Chrome Web Store
./scripts/make-store-images.sh   # store/images/*.png (needs Google Chrome)
```

## Customize

Open the popup and click **Settings** (or right-click the toolbar icon → **Options**) to:

- choose the skip time and long-skip time: pick a preset or type any number of seconds (1–3600)
- choose the long-skip key: Option/Alt or Shift
- choose the volume step
- add, remove or move shortcut keys (click **+**, then press a key)
- turn on-screen messages and the 0–9 jump keys on or off
- manage the sites where Video Keys stays off

## Permissions

| Permission | Why |
|---|---|
| `storage` | Saves your settings (synced across your browsers by Chrome) |
| `activeTab` | Lets the popup read the current site's name when you open it, so you can turn that site off |
| Access to all sites (content script) | Videos can be on any site and inside embedded players from other domains |

The extension sends nothing anywhere and collects no data. See the [privacy policy](PRIVACY.md).

## Known limitations

- **Netflix:** Video Keys always stays off on Netflix. Netflix's player shows an error when anything outside Netflix changes the playback position, and Netflix already has the same shortcuts (Space, ← →, ↑ ↓, F, M).

- Players drawn on a `<canvas>`, or videos inside closed shadow DOM, can't be detected.
- On Windows and Linux, Alt + ← / → is also the browser's Back / Forward shortcut. Video Keys only takes it over on pages with a video; switch the long-skip key to Shift if you prefer.
- Sites that use the same keys for their own shortcuts are overridden while Video Keys is on. Turn Video Keys off for that site from the popup.

## Contributing

Issues and pull requests are welcome. Please describe the site and player where something doesn't work.

## License

[MIT](LICENSE)
