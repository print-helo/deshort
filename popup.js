const toggle = document.getElementById("toggle");
const statusText = document.getElementById("status");

function updateUI(enabled) {
  toggle.checked = enabled;
  statusText.textContent = enabled ? "Shorts are hidden" : "Shorts are visible";
  statusText.classList.toggle("active", enabled);
}

// Load saved state (default: true)
chrome.storage.local.get({ enabled: true }, (data) => {
  updateUI(data.enabled);
});

// Save and update UI on toggle
toggle.addEventListener("change", () => {
  const enabled = toggle.checked;
  chrome.storage.local.set({ enabled }, () => {
    updateUI(enabled);
  });
});