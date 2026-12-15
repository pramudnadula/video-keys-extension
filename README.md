# Video Keys

**Keyboard shortcuts for any video on the web: play/pause, skip 10 seconds, volume, mute, speed and fullscreen.**

Many video sites have players with broken, tiny or missing controls, or players buried inside iframes
where your keyboard does nothing. Video Keys gives every HTML5 video the same YouTube-style shortcuts,
without changing how the page looks.

## Features

- ⌨️ **YouTube-style shortcuts** on any site with an HTML5 `<video>`
- 🪟 **Works inside iframes**: key presses on the page are passed to the player inside embedded frames, so you don't have to click the player first
- 💬 **On-screen feedback**: a small message shows what happened ("⏩ +10s 12:34", "🔊 80%")
- 🖥️ **Fullscreen**, even for players that sit inside an iframe
- ✍️ **Stays out of your way** while you type in search boxes and forms
- 🔘 **One-click on/off** from the toolbar icon (the badge shows ON / OFF)
- 🔒 **Private**: no tracking, no network requests, no data collected

## Keyboard shortcuts

| Key | Action |
|---|---|
| `Space` or `K` | Play / pause |
| `→` or `L` | Forward 10 seconds |
| `←` or `J` | Back 10 seconds |
| `↑` / `↓` | Volume up / down 10% |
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
5. Pin **Video Keys** to the toolbar. Click the icon to turn it on or off.

Works in Chrome and other Chromium browsers (Edge, Brave, Opera, Arc).

### Chrome Web Store

Coming soon.

## How it works

- `content.js` runs in every frame of the page. When you press a shortcut, the frame that receives the key controls its own video, or passes the command down to its iframes until the frame holding the video handles it.
- Browsers only allow fullscreen right after a user action, so the frame that got the key press puts the player's iframe into fullscreen, and the player inside is stretched to fill the screen.
- `background.js` only handles the toolbar on/off switch and badge.

```
manifest.json   Extension manifest (Manifest V3)
background.js   Toolbar on/off toggle and badge
content.js      Shortcuts, video detection, iframe relay, on-screen messages
content.css     On-screen message and fullscreen styles
```

## Customize

Change the step sizes at the top of `content.js`:

```js
const SEEK = 10; // seconds per skip
const VOL = 0.1; // 10% volume per step
```

Then press reload ↻ on the extension card in `chrome://extensions` and refresh the video page.

## Permissions

| Permission | Why |
|---|---|
| `storage` | Remembers whether the extension is on or off |
| Access to all sites (content script) | Videos can be on any site and inside embedded players from other domains |

The extension sends nothing anywhere and collects no data.

## Known limitations

- Players drawn on a `<canvas>`, or videos inside closed shadow DOM, can't be detected.
- Sites that use the same keys for their own shortcuts are overridden while Video Keys is on. Click the toolbar icon to turn it off.

## Contributing

Issues and pull requests are welcome. Please describe the site and player where something doesn't work.

## License

[MIT](LICENSE)
