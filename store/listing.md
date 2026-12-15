# Chrome Web Store listing: copy and paste

Everything you need to type into the Chrome Web Store Developer Dashboard.

---

## Store listing tab

### Name
```
Video Keys
```

### Summary (from manifest, max 132 characters)
```
Keyboard shortcuts for any web video: play/pause, skip, volume, speed and fullscreen, even in embedded players.
```

### Description
```
Video Keys gives every video on the web the same familiar keyboard shortcuts.

Many sites have players with tiny, broken or missing controls, or put the player inside an embedded frame where your keyboard does nothing. Video Keys fixes that without changing how the page looks.

SHORTCUTS (all can be changed)
• Space or K: play / pause
• → or L: skip forward 10 seconds
• ← or J: skip back 10 seconds
• Option/Alt + ← or →: long skip, 1 minute by default
• ↑ / ↓: volume up / down
• M: mute / unmute
• F: fullscreen
• ] and [: faster / slower, = for normal speed
• 0–9: jump to 0%–90% of the video

FEATURES
• Works on any site with an HTML5 video, including players inside iframes. No need to click the player first.
• Small on-screen messages show what happened, like "⏩ +10s 12:34" or "🔊 80%".
• Settings page: set any skip time and long-skip time (1 second to 1 hour), the volume step, and change or add any shortcut key.
• Turn it off for a single site in one click from the toolbar popup. An "OFF" badge shows where it's off.
• Ignores your key presses while you type in search boxes and forms.
• Light and dark mode. Settings sync across your Chrome browsers.

PRIVATE BY DESIGN
No tracking, no analytics, no ads, no network requests. Video Keys never collects or sends any data.

Open source: https://github.com/pramudnadula/video-keys-extension
```

### Category
```
Tools
```
(Alternative: "Accessibility")

### Language
```
English
```

### Graphic assets (in `store/images/`)
| Field | File | Size |
|---|---|---|
| Store icon | `icons/icon128.png` | 128×128 |
| Screenshots (upload in this order) | `screenshot-1-shortcuts.png`, `screenshot-2-popup.png`, `screenshot-3-settings.png` | 1280×800 |
| Small promo tile | `promo-small-440x280.png` | 440×280 |
| Marquee promo tile (optional) | `promo-marquee-1400x560.png` | 1400×560 |

### Additional fields
| Field | Value |
|---|---|
| Official URL | none |
| Homepage URL | `https://github.com/pramudnadula/video-keys-extension` |
| Support URL | `https://github.com/pramudnadula/video-keys-extension/issues` |
| Mature content | No |

---

## Privacy tab

### Single purpose description
```
Video Keys adds keyboard shortcuts (play/pause, skip, volume, mute, speed, fullscreen) to HTML5 videos on web pages.
```

### Permission justifications

**storage**
```
Saves the user's settings: on/off state, sites where the extension is turned off, skip time, volume step and custom shortcut keys.
```

**activeTab**
```
When the user opens the toolbar popup, the extension reads the current tab's hostname so the user can turn the shortcuts off for that site. The hostname is only saved in the user's own settings.
```

**Host permission (content script on all sites)**
```
Videos can appear on any website and inside embedded players served from other domains, so the content script must run on all pages and frames to find the <video> element and control it when the user presses a shortcut key. It does not read or modify page content beyond controlling the video and showing a small on-screen message.
```

**Remote code**
```
No, I am not using remote code.
```

### Data usage
Tick **none** of the data types (the extension collects no user data).

Then tick all three certifications:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

### Privacy policy URL
```
https://github.com/pramudnadula/video-keys-extension/blob/main/PRIVACY.md
```

---

## Distribution tab
| Field | Value |
|---|---|
| Payments | Free |
| Visibility | Public |
| Regions | All regions |
