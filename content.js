// ---------------------------------------------------------------
// No Shorts Anywhere - content script
// Runs on youtube.com pages (see manifest.json "matches").
// ---------------------------------------------------------------

// true  = open a Shorts link as a normal video (watch?v=ID)
// false = send the user to the YouTube home page instead
const OPEN_AS_NORMAL_VIDEO = true;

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

  // Check only the path, not the whole URL. This way a search for the text
  // "youtube.com/shorts/" will not trigger a redirect by mistake.
  const path = window.location.pathname;
  if (!path.startsWith("/shorts/")) return;

  // Path looks like /shorts/VIDEO_ID. Video IDs are 11 characters (letters,
  // numbers, - and _). We validate the ID before putting it in a new URL.
  const videoId = path.split("/")[2];
  if (OPEN_AS_NORMAL_VIDEO && videoId && /^[\w-]{11}$/.test(videoId)) {
    window.location.replace(window.location.origin + "/watch?v=" + videoId);
  } else {
    window.location.replace(window.location.origin + "/");
  }
}

// Optimistically enable at document_start to prevent Shorts from flashing
if (document.documentElement) {
  document.documentElement.classList.add("no-shorts-enabled");
}

// Sync with saved preference
chrome.storage.local.get({ enabled: true }, (data) => {
  if (chrome.runtime.lastError) {
    // If storage fails, keep the default (enabled)
    console.warn("No Shorts Anywhere: could not read settings", chrome.runtime.lastError);
    applyState(true);
    return;
  }
  applyState(data.enabled);
});

// React instantly when toggled in the popup
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.enabled) {
    applyState(changes.enabled.newValue);
  }
});

// Handle YouTube's single-page-app navigation.
// "true" (capture) makes sure we catch the event wherever YouTube fires it.
window.addEventListener("yt-navigate-start", blockShortsUrl, true);
window.addEventListener("yt-navigate-finish", blockShortsUrl, true);
// Back / forward buttons
window.addEventListener("popstate", blockShortsUrl);
