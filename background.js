// Shows an "OFF" badge on tabs where Video Keys is switched off.
// Each page's top frame reports its state (see content.js), so no "tabs" permission is needed.

function setBadge(tabId, on) {
  chrome.action.setBadgeText({ tabId, text: on ? "" : "OFF" });
  chrome.action.setBadgeBackgroundColor({ tabId, color: "#6b7280" });
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg && msg.type === "vk-state" && sender.tab && sender.frameId === 0) {
    setBadge(sender.tab.id, msg.on);
  }
});

// Open the settings page once after a fresh install so people see the shortcuts.
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") chrome.runtime.openOptionsPage();
});
