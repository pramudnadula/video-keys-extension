# Privacy policy for Video Keys

_Last updated: 16 December 2026_

Video Keys is a browser extension that adds keyboard shortcuts to videos on web pages.

## What it collects

**Nothing.** Video Keys does not collect, store, sell or share any personal data or browsing data.

- It makes **no network requests**. It has no server, analytics, tracking, ads or third-party code.
- It does not read, record or send the pages you visit, what you watch, or what you type.

## What it stores

Your **settings** are saved with Chrome's built-in storage (`chrome.storage.sync`):

- whether the extension is on
- the list of sites where you turned it off
- the skip time, volume step and your shortcut keys
- whether on-screen messages and number keys are on

If you are signed in to Chrome with sync turned on, Chrome syncs these settings between your own browsers.
This is handled by Google's Chrome sync. Video Keys itself never sends them anywhere.
You can delete them at any time with **Settings → Reset all settings**, or by removing the extension.

## Permissions

| Permission | How it is used |
|---|---|
| `storage` | Saves the settings listed above. |
| `activeTab` | When you open the popup, it reads the current tab's site name so you can turn Video Keys off for that site. The name is used only in the popup and in your settings. |
| Access to all sites | The shortcut script runs on web pages so it can find the `<video>` element and play, pause, seek, change volume or go fullscreen when you press a key. It does not read or change anything else on the page. |

## Changes

If this policy changes, the new version will be posted here with a new date.

## Contact

Questions or concerns: open an issue at
https://github.com/pramudnadula/video-keys-extension/issues
