# Publishing to the Chrome Web Store

A step-by-step checklist. All the text to paste is in [`listing.md`](listing.md).

## 0. One-time setup

1. Go to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) and sign in with the Google account that should own the extension.
2. Accept the developer agreement and pay the **one-time US$5 registration fee**.
3. In **Account**, fill in your publisher name and verify your contact email. Store listings can't be published until the email is verified.
4. Turn on **2-Step Verification** for the Google account (the dashboard requires it to publish).

## 1. Build the upload

```bash
./scripts/build.sh
```

This creates `dist/video-keys-<version>.zip` with only the runtime files.
Before building, test the unpacked folder in `chrome://extensions` one last time.

## 2. (Optional) Refresh the images

If the popup or settings page changed, regenerate the screenshots and promo tiles:

```bash
./scripts/make-store-images.sh
```

Output goes to `store/images/`. The designs are HTML files in `store/src/`.

## 3. Create the item

1. In the dashboard click **New item** and upload the zip.
2. **Store listing** tab: paste the description, pick the category and upload the images, following `listing.md`.
3. **Privacy** tab: paste the single purpose, the permission justifications and the privacy policy URL. Tick no data types and all three certifications.
4. **Distribution** tab: Free, Public, all regions.
5. Click **Submit for review**.

Reviews usually take from a few days up to a few weeks. Extensions that run on all sites are often reviewed in more depth, so the clear permission justifications matter.

## 4. After it's approved

1. Copy the store link and update the README's **Chrome Web Store** section and the badge.
2. Tag the release in git:
   ```bash
   git tag v1.1.0 && git push --tags
   ```

## Updating later

1. Raise `"version"` in `manifest.json` (for example `1.1.0` → `1.2.0`). The store rejects an upload with the same version.
2. Run `./scripts/build.sh`.
3. In the dashboard open the item → **Package** → **Upload new package**, then **Submit for review**.

## Common rejection reasons to avoid

- **Other brands' names** in the name, summary or images. Keep site names such as YouTube out of the listing.
- **Screenshots showing copyrighted video** from real sites. Use the generated images.
- **Missing or vague permission justifications.**
- **Code that isn't in the package.** Video Keys loads no remote code, so the answer to "remote code" is No.
