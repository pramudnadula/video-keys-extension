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
    longSeek: 60, // seconds per long skip (modifier + skip key)
    longSeekMod: "alt", // "alt" (Option on Mac) or "shift"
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

  const clampSeconds = (n, fallback) => {
    n = Math.round(Number(n));
    return Number.isFinite(n) && n >= 1 && n <= 3600 ? n : fallback;
  };

  // "10s", "1m", "1m 30s"
  function fmtDuration(sec) {
    if (sec < 60) return `${sec}s`;
    const m = Math.floor(sec / 60);
    const r = sec % 60;
    return r ? `${m}m ${r}s` : `${m}m`;
  }

  const isMac = /mac|iphone|ipad/i.test(
    (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent
  );
  const modName = (mod) => (mod === "shift" ? "Shift" : isMac ? "⌥ Option" : "Alt");
  const modShort = (mod) => (mod === "shift" ? "Shift" : isMac ? "⌥" : "Alt");

  function withDefaults(s) {
    const out = {
      ...DEFAULTS,
      ...s,
      keys: { ...DEFAULTS.keys, ...(s && s.keys) },
      disabledSites: Array.isArray(s && s.disabledSites) ? s.disabledSites : [],
    };
    out.seek = clampSeconds(out.seek, DEFAULTS.seek);
    out.longSeek = clampSeconds(out.longSeek, DEFAULTS.longSeek);
    if (out.longSeekMod !== "shift" && out.longSeekMod !== "alt") out.longSeekMod = DEFAULTS.longSeekMod;
    return out;
  }

  function load() {
    return new Promise((resolve) => chrome.storage.sync.get(null, (s) => resolve(withDefaults(s))));
  }

  function save(patch) {
    return new Promise((resolve) => chrome.storage.sync.set(patch, resolve));
  }

  // Sites where Video Keys always stays out of the way, and why.
  const BUILTIN_OFF = [
    {
      domain: "netflix.com",
      reason:
        "Netflix has its own shortcuts (Space, ← →, ↑ ↓, F, M). Its player shows an error when another tool skips the video, so Video Keys stays off here.",
    },
  ];
  function builtinOff(host) {
    if (!host) return null;
    return BUILTIN_OFF.find((b) => host === b.domain || host.endsWith("." + b.domain)) || null;
  }

  function siteOn(settings, host) {
    if (builtinOff(host)) return false;
    return settings.enabled && !(host && settings.disabledSites.includes(host));
  }

  return {
    ACTIONS,
    DEFAULTS,
    normKey,
    keyName,
    withDefaults,
    load,
    save,
    siteOn,
    builtinOff,
    clampSeconds,
    fmtDuration,
    isMac,
    modName,
    modShort,
  };
})();
