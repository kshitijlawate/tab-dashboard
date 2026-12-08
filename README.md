# tab-dashboard

A Chrome extension (Manifest V3) built with Material Design 3 Web components (`@material/web`) to browse, search, jump to, and copy all open Chrome tabs as Markdown.

## Features

- **Multi-Level Accordion View**: Organizes open tabs by **Window** → **Pinned / Tab Group** → **Tab** using native `<details>`/`<summary>` accordions with smooth transitions.
- **Pinned Tabs First**: Separates pinned tabs into a dedicated **Pinned** section at the start of each window (above tab groups and ungrouped tabs).
- **Window & Group Context**:
  - Highlights the active window with a `Current` badge and installed PWAs with a `Web App` badge.
  - Preserves Chrome tab group names and colors (light & dark adapted) plus tab count badges.
- **Live Search**: Filter instantly by tab title, URL, or group/section name (`Esc` or clear button to reset).
- **Copy as Markdown**: One-click export of the currently displayed (or filtered) windows, groups, and tabs as structured Markdown (`## Window`, `### Group`, `- [Title](URL)`).
- **Manual Refresh**: Re-query open windows, tab groups, and tabs on demand.
- **System Dark Mode**: Automatically follows OS/browser light and dark theme preferences via CSS `color-scheme: light dark` and `light-dark()` tokens.

## Installation (Unpacked)

1. Clone this repository:
   ```sh
   git clone https://github.com/kshitijlawate/tab-dashboard.git
   ```
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the cloned folder.

> `vendor/material.js` is committed in the repo, so no build step is required just to load the extension.

## Development

If you add or modify Material Web component imports in `src/material.js`:

```sh
npm install
npm run build
```

This bundles `@material/web` locally into `vendor/material.js` using `esbuild` so the extension stays compliant with Manifest V3's Content Security Policy.

## Project Structure

- `manifest.json` — Extension manifest (MV3, permissions: `tabs`, `tabGroups`, `favicon`, `windows`)
- `popup.html` / `popup.css` / `popup.js` — Popup markup, Material 3 styling, and tab tree/search/Markdown logic
- `src/material.js` — Material Web component entry point
- `vendor/material.js` — Prebuilt ESM bundle loaded by the popup
- `FUTURE_FEATURES.md` — Planned enhancements (e.g., Chrome Side Panel support)

A Chrome extension (Manifest V3) built with Material Design 3 Web components (`@material/web`) to browse, search, jump to, and copy all open Chrome tabs as Markdown.

## Features

- **Multi-Level Accordion View**: Organizes open tabs by **Window** → **Pinned / Tab Group** → **Tab** using native `<details>`/`<summary>` accordions with smooth transitions.
- **Pinned Tabs First**: Separates pinned tabs into a dedicated **Pinned** section at the start of each window (above tab groups and ungrouped tabs).
- **Window & Group Context**:
  - Highlights the active window with a `Current` badge and installed PWAs with a `Web App` badge.
  - Preserves Chrome tab group names and colors (light & dark adapted) plus tab count badges.
- **Live Search**: Filter instantly by tab title, URL, or group/section name (`Esc` or clear button to reset).
- **Copy as Markdown**: One-click export of the currently displayed (or filtered) windows, groups, and tabs as structured Markdown (`## Window`, `### Group`, `- [Title](URL)`).
- **Manual Refresh**: Re-query open windows, tab groups, and tabs on demand.
- **System Dark Mode**: Automatically follows OS/browser light and dark theme preferences via CSS `color-scheme: light dark` and `light-dark()` tokens.

## Installation (Unpacked)

1. Clone this repository:
   ```sh
   git clone https://github.com/kshitijlawate/tab-dashboard.git
   ```
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the cloned folder.

> `vendor/material.js` is committed in the repo, so no build step is required just to load the extension.

## Development

If you add or modify Material Web component imports in `src/material.js`:

```sh
npm install
npm run build
```

This bundles `@material/web` locally into `vendor/material.js` using `esbuild` so the extension stays compliant with Manifest V3's Content Security Policy.

## Project Structure

- `manifest.json` — Extension manifest (MV3, permissions: `tabs`, `tabGroups`, `favicon`, `windows`)
- `popup.html` / `popup.css` / `popup.js` — Popup markup, Material 3 styling, and tab tree/search/Markdown logic
- `src/material.js` — Material Web component entry point
- `vendor/material.js` — Prebuilt ESM bundle loaded by the popup
- `FUTURE_FEATURES.md` — Planned enhancements (e.g., Chrome Side Panel support)
