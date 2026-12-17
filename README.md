# UTM Builder — Chrome extension

[![CI](https://github.com/rahmatanik/utm-builder-extension/actions/workflows/ci.yml/badge.svg)](https://github.com/rahmatanik/utm-builder-extension/actions/workflows/ci.yml) ![Chrome](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white) ![No build step](https://img.shields.io/badge/build-none-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue)

Build consistent UTM campaign links for the page you're on in two clicks. Messy tags (`Facebook`, `facebook`,
`FB Ads`) split your analytics; this extension normalizes them as you type.

## Features

- Reads the **current tab** URL, **replaces** any existing `utm_*` tags and keeps other query params and `#hash`
- **Normalization**: lower-case, accents removed, spaces → dashes (toggleable)
- **Validation** of required fields (`source`, `medium`, `campaign`)
- **Presets** synced across your Chrome profiles (`chrome.storage.sync`); last draft remembered
- **Copy clean URL** — strip tracking parameters before sharing a link
- Keyboard shortcut **Alt+Shift+U**
- Minimal permissions: `activeTab` + `storage`; no network requests, no analytics

## Install (developer mode)

1. Clone/download this repo
2. Open `chrome://extensions`, enable **Developer mode**
3. **Load unpacked** → select the folder

## Development

Pure logic lives in [`utm.js`](utm.js) and is unit-tested with Node's built-in test runner:

```bash
npm test
npm run zip   # package for the Chrome Web Store
```

## License

MIT © Rahmat Ullah
