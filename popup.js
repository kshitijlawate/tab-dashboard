const GROUP_COLORS = new Set([
  "grey",
  "blue",
  "red",
  "yellow",
  "green",
  "pink",
  "purple",
  "cyan",
  "orange",
]);

const PINNED_KEY = "__pinned__";

const FALLBACK_ICON =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><circle cx='8' cy='8' r='6' fill='%239aa0a6'/></svg>";

let cachedMarkdown = "";
let loadedData = null;

function getFaviconUrl(pageUrl) {
  if (!pageUrl) return FALLBACK_ICON;
  const url = new URL(chrome.runtime.getURL("/_favicon/"));
  url.searchParams.set("pageUrl", pageUrl);
  url.searchParams.set("size", "16");
  return url.toString();
}

function createPinIcon() {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "13");
  svg.setAttribute("height", "13");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("group-pill-icon");

  const path = document.createElementNS(svgNS, "path");
  path.setAttribute(
    "d",
    "M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z",
  );
  svg.appendChild(path);
  return svg;
}

function createBadge(text, extraClass = "") {
  const badge = document.createElement("span");
  badge.className = extraClass ? `badge ${extraClass}` : "badge";
  badge.textContent = text;
  return badge;
}

function renderTabs(rawQuery = "") {
  if (!loadedData) return;

  const status = document.getElementById("status");
  const container = document.getElementById("tab-list");
  const { tabs, groupMap, windowMap, currentWindowId } = loadedData;

  const query = rawQuery.trim().toLowerCase();
  const isSearching = query.length > 0;

  // Build full window -> group -> tabs map first so window numbering stays stable
  const allWindowIds = [];
  const allWindowsMap = new Map();
  for (const tab of tabs) {
    if (!allWindowsMap.has(tab.windowId)) {
      allWindowIds.push(tab.windowId);
      allWindowsMap.set(tab.windowId, new Map());
    }
    const windowGroups = allWindowsMap.get(tab.windowId);
    const bucketKey = tab.pinned ? PINNED_KEY : tab.groupId;
    if (!windowGroups.has(bucketKey)) {
      windowGroups.set(bucketKey, []);
    }
    windowGroups.get(bucketKey).push(tab);
  }

  container.innerHTML = "";
  const markdownLines = [];
  let matchedTabCount = 0;

  allWindowIds.forEach((windowId, idx) => {
    const windowGroups = allWindowsMap.get(windowId);
    const orderedEntries = [];
    if (windowGroups.has(PINNED_KEY)) {
      orderedEntries.push([PINNED_KEY, windowGroups.get(PINNED_KEY)]);
    }
    for (const entry of windowGroups) {
      if (entry[0] !== PINNED_KEY) {
        orderedEntries.push(entry);
      }
    }

    const filteredGroups = new Map();

    for (const [groupKey, groupTabs] of orderedEntries) {
      const isPinned = groupKey === PINNED_KEY;
      const groupInfo = isPinned ? null : groupMap.get(groupKey);
      const groupLabel = isPinned
        ? "Pinned"
        : groupKey === chrome.tabGroups.TAB_GROUP_ID_NONE
          ? "Ungrouped"
          : groupInfo?.title || `Group (${groupInfo?.color || "unknown"})`;

      if (!isSearching) {
        filteredGroups.set(groupKey, {
          isPinned,
          groupInfo,
          groupLabel,
          tabs: groupTabs,
        });
      } else {
        const groupMatches = groupLabel.toLowerCase().includes(query);
        const matchingTabs = groupMatches
          ? groupTabs
          : groupTabs.filter((tab) => {
              const title = (tab.title || "").toLowerCase();
              const url = (tab.url || tab.pendingUrl || "").toLowerCase();
              return title.includes(query) || url.includes(query);
            });
        if (matchingTabs.length > 0) {
          filteredGroups.set(groupKey, {
            isPinned,
            groupInfo,
            groupLabel,
            tabs: matchingTabs,
          });
        }
      }
    }

    if (filteredGroups.size === 0) return;

    const winInfo = windowMap.get(windowId);
    const isApp = winInfo?.type === "app";
    const isCurrent = windowId === currentWindowId;
    const baseTitle = `Window ${idx + 1}`;

    const tags = [];
    if (isApp) tags.push("Web App");
    if (isCurrent) tags.push("Current");
    const suffix = tags.length ? ` (${tags.join(", ")})` : "";
    markdownLines.push(`## ${baseTitle}${suffix}`);

    let windowTabCount = 0;
    for (const { tabs: groupTabs } of filteredGroups.values()) {
      windowTabCount += groupTabs.length;
    }
    matchedTabCount += windowTabCount;

    // Level 1 Accordion: Window
    const winDetails = document.createElement("details");
    winDetails.className = "window-accordion";
    winDetails.open = isSearching || isCurrent;

    const winSummary = document.createElement("summary");
    winSummary.className = "window-summary md-typescale-title-small";
    winSummary.appendChild(document.createElement("md-ripple"));

    const winLabelEl = document.createElement("span");
    winLabelEl.className = "window-label";
    winLabelEl.textContent = baseTitle;
    winSummary.appendChild(winLabelEl);

    if (isCurrent) {
      winSummary.appendChild(createBadge("Current", "badge-current"));
    }
    if (isApp) {
      winSummary.appendChild(createBadge("Web App"));
    }

    const winCount = document.createElement("span");
    winCount.className = "count-badge";
    winCount.textContent = String(windowTabCount);
    winSummary.appendChild(winCount);

    winDetails.appendChild(winSummary);

    const winBody = document.createElement("div");
    winBody.className = "window-body";

    for (const { isPinned, groupInfo, groupLabel, tabs: groupTabs } of filteredGroups.values()) {
      markdownLines.push(`### ${groupLabel}`);

      // Level 2 Accordion: Tab Group / Pinned
      const groupDetails = document.createElement("details");
      groupDetails.className = "group-accordion";
      groupDetails.open = true;

      const groupSummary = document.createElement("summary");
      groupSummary.className = "group-summary md-typescale-label-large";
      groupSummary.appendChild(document.createElement("md-ripple"));

      const groupPill = document.createElement("span");
      groupPill.className = isPinned
        ? "group-pill group-pill-pinned"
        : "group-pill";
      if (isPinned) {
        groupPill.appendChild(createPinIcon());
      }
      groupPill.appendChild(document.createTextNode(groupLabel));
      if (groupInfo?.color && GROUP_COLORS.has(groupInfo.color)) {
        groupPill.dataset.color = groupInfo.color;
      }
      groupSummary.appendChild(groupPill);

      const groupCount = document.createElement("span");
      groupCount.className = "count-badge";
      groupCount.textContent = String(groupTabs.length);
      groupSummary.appendChild(groupCount);

      groupDetails.appendChild(groupSummary);

      const ul = document.createElement("ul");
      ul.className = isPinned ? "tab-ul tab-ul-pinned" : "tab-ul";
      if (groupInfo?.color && GROUP_COLORS.has(groupInfo.color)) {
        ul.dataset.color = groupInfo.color;
      }

      for (const tab of groupTabs) {
        const targetUrl = tab.url || tab.pendingUrl || "";
        markdownLines.push(`- [${tab.title}](${targetUrl})`);

        const li = document.createElement("li");

        const link = document.createElement("a");
        link.className = "tab-link md-typescale-body-medium";
        link.href = targetUrl;
        link.title = `${tab.title}\n${targetUrl}`;
        link.appendChild(document.createElement("md-ripple"));

        const favicon = document.createElement("img");
        favicon.className = "favicon";
        favicon.src = getFaviconUrl(targetUrl);
        favicon.alt = "";
        favicon.onerror = () => {
          favicon.src = FALLBACK_ICON;
        };
        link.appendChild(favicon);

        const titleSpan = document.createElement("span");
        titleSpan.className = "tab-title";
        titleSpan.textContent = tab.title || targetUrl;
        link.appendChild(titleSpan);

        link.addEventListener("click", (e) => {
          e.preventDefault();
          chrome.tabs.update(tab.id, { active: true });
          chrome.windows.update(tab.windowId, { focused: true });
        });

        li.appendChild(link);
        ul.appendChild(li);
      }

      markdownLines.push("");
      groupDetails.appendChild(ul);
      winBody.appendChild(groupDetails);
    }

    winDetails.appendChild(winBody);
    container.appendChild(winDetails);
  });

  if (isSearching && matchedTabCount === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state md-typescale-body-medium";
    empty.textContent = `No tabs matching "${rawQuery.trim()}"`;
    container.appendChild(empty);
  }

  cachedMarkdown = markdownLines.join("\n").trim();

  if (isSearching) {
    status.textContent = `${matchedTabCount} of ${tabs.length} tabs`;
  } else {
    const winCount = allWindowIds.length;
    status.textContent = `${tabs.length} tabs · ${winCount} window${winCount === 1 ? "" : "s"}`;
  }
}

async function loadAndRenderTabs() {
  const status = document.getElementById("status");
  const searchInput = document.getElementById("search-input");

  try {
    const [tabs, groups, allWindows, currentWindow] = await Promise.all([
      chrome.tabs.query({}),
      chrome.tabGroups.query({}),
      chrome.windows.getAll(),
      chrome.windows.getCurrent(),
    ]);

    loadedData = {
      tabs,
      groupMap: new Map(groups.map((g) => [g.id, g])),
      windowMap: new Map(allWindows.map((w) => [w.id, w])),
      currentWindowId: currentWindow.id,
    };

    renderTabs(searchInput?.value || "");
  } catch (err) {
    status.textContent = `Error: ${err.message}`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const copyBtn = document.getElementById("copy-btn");
  const refreshBtn = document.getElementById("refresh-btn");
  const searchInput = document.getElementById("search-input");
  const clearSearchBtn = document.getElementById("clear-search-btn");
  const status = document.getElementById("status");

  copyBtn.addEventListener("click", async () => {
    await navigator.clipboard.writeText(cachedMarkdown);
    status.textContent = "Copied to clipboard!";
  });

  refreshBtn.addEventListener("click", async () => {
    refreshBtn.classList.add("refreshing");
    refreshBtn.disabled = true;
    try {
      await loadAndRenderTabs();
    } finally {
      refreshBtn.classList.remove("refreshing");
      refreshBtn.disabled = false;
    }
  });

  const updateSearch = () => {
    clearSearchBtn.hidden = searchInput.value.length === 0;
    renderTabs(searchInput.value);
  };

  searchInput.addEventListener("input", updateSearch);
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && searchInput.value.length > 0) {
      e.preventDefault();
      searchInput.value = "";
      updateSearch();
    }
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    updateSearch();
    searchInput.focus();
  });

  loadAndRenderTabs();
});
