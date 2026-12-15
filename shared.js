// Shared by the content script, popup, settings page and background worker.
/* exported VK */
const VK = (() => {
  const ACTIONS = [
    { id: "toggle", label: "Play / pause" },
    { id: "back", label: "Skip back" },
    { id: "forward", label: "Skip forward" },
    { id: "volUp", label: "Volume up" },
    { id: "volDown", label: "Volume down" },
    { id: "mute", label: "Mute / unmute" },
    { id: "fullscreen", label: "Fullscreen" },
    { id: "slower", label: "Slower" },
    { id: "faster", label: "Faster" },
    { id: "normalSpeed", label: "Normal speed" },
  ];

  const DEFAULTS = {
    enabled: true, // master switch for all sites
    disabledSites: [], // hostnames where the extension stays off
    seek: 10, // seconds per skip
    volStep: 10, // percent per volume step
    showOsd: true, // on-screen messages
    numberKeys: true, // 0–9 jump to 0%–90%
    keys: {
      toggle: [" ", "k"],
      back: ["ArrowLeft", "j"],
      forward: ["ArrowRight", "l"],
      volUp: ["ArrowUp"],
      volDown: ["ArrowDown"],
      mute: ["m"],
      fullscreen: ["f"],
      slower: ["<", "["],
      faster: [">", "]"],
      normalSpeed: ["="],
    },
  };

  // Letters are stored lower-case so Caps Lock / Shift don't matter.
  const normKey = (k) => (k.length === 1 ? k.toLowerCase() : k);

  const KEY_NAMES = {
    " ": "Space",
    ArrowLeft: "←",
    ArrowRight: "→",
    ArrowUp: "↑",
    ArrowDown: "↓",
    Enter: "Enter",
    Backspace: "Backspace",
    Delete: "Delete",
    Home: "Home",
    End: "End",
    PageUp: "Page Up",
    PageDown: "Page Down",
  };
  const keyName = (k) => KEY_NAMES[k] || (k.length === 1 ? k.toUpperCase() : k);

  function withDefaults(s) {
    return {
      ...DEFAULTS,
      ...s,
      keys: { ...DEFAULTS.keys, ...(s && s.keys) },
      disabledSites: Array.isArray(s && s.disabledSites) ? s.disabledSites : [],
    };
  }

  function load() {
    return new Promise((resolve) => chrome.storage.sync.get(null, (s) => resolve(withDefaults(s))));
  }

  function save(patch) {
    return new Promise((resolve) => chrome.storage.sync.set(patch, resolve));
  }

  function siteOn(settings, host) {
    return settings.enabled && !(host && settings.disabledSites.includes(host));
  }

  return { ACTIONS, DEFAULTS, normKey, keyName, withDefaults, load, save, siteOn };
})();
