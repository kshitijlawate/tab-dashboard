# Future Features

## Open Extension as a Side Panel (Sidebar)

Allow opening **Copy Open Tabs** as a persistent Chrome Side Panel via the Manifest V3 [`chrome.sidePanel`](https://developer.chrome.com/docs/extensions/reference/api/sidePanel) API.

### Planned Changes

1. **`manifest.json`**
   - Add `"sidePanel"` to `"permissions"`.
   - Add `"side_panel": { "default_path": "popup.html" }`.
   - (Optional) Add `"background": { "service_worker": "background.js" }` if clicking the toolbar icon should open the side panel directly.

2. **Toolbar Icon Behavior (`background.js`)**
   - **Side panel only**: Call `chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })` in `chrome.runtime.onInstalled` so clicking the extension icon toggles the side panel instead of the popup.
   - **Popup + Side Panel**: Omit `openPanelOnActionClick` and let users open the side panel from Chrome's Side Panel menu or via an explicit "Open in Side Panel" button calling `chrome.sidePanel.open()`.

3. **Responsive Layout (`popup.css`)**
   - Update `html, body` from fixed `400px` × `540px` popup dimensions to fluid sizing (e.g., `width: 100%; height: 100vh; max-height: 100vh;`) when rendered inside the resizable side panel.

4. **Live Auto-Refresh (`popup.js`)**
   - Subscribe to `chrome.tabs`, `chrome.tabGroups`, and `chrome.windows` events (`onCreated`, `onRemoved`, `onUpdated`, `onMoved`, `onActivated`) with a short debounce so the list stays in sync while the sidebar remains open.
