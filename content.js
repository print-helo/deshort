let isEnabled = true;

function applyState(enabled) {
  isEnabled = enabled;
  document.documentElement.classList.toggle("no-shorts-enabled", enabled);
  if (enabled) {
    blockShortsUrl();
  }
}

function blockShortsUrl() {
  if (!isEnabled) return;
  const url = window.location.href;
  if (url.includes("youtube.com/shorts/")) {
    window.location.replace("https://www.youtube.com/");
  }
}

// Optimistically enable at document_start to prevent Shorts from flashing
document.documentElement.classList.add("no-shorts-enabled");

// Sync with saved preference
chrome.storage.local.get({ enabled: true }, (data) => {
  applyState(data.enabled);
});

// React instantly when toggled in the popup
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.enabled) {
    applyState(changes.enabled.newValue);
  }
});

// Handle YouTube's single-page-app navigation
window.addEventListener("yt-navigate-start", blockShortsUrl);
window.addEventListener("yt-navigate-finish", blockShortsUrl);