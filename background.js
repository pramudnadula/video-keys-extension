// Toolbar click turns the keyboard controls ON / OFF everywhere.
async function showBadge(enabled) {
  await chrome.action.setBadgeText({ text: enabled ? "ON" : "OFF" });
  await chrome.action.setBadgeBackgroundColor({ color: enabled ? "#16a34a" : "#6b7280" });
}

async function getEnabled() {
  const { enabled } = await chrome.storage.local.get({ enabled: true });
  return enabled;
}

chrome.runtime.onInstalled.addListener(async () => showBadge(await getEnabled()));
chrome.runtime.onStartup.addListener(async () => showBadge(await getEnabled()));

chrome.action.onClicked.addListener(async () => {
  const enabled = !(await getEnabled());
  await chrome.storage.local.set({ enabled });
  await showBadge(enabled);
});
