// Video Keys — runs in every frame of every page.
// The frame that gets the key press controls its own video if it has one;
// otherwise it passes the command down into its iframes (the player is often
// inside an embedded iframe).
(() => {
  if (window.__vkcLoaded) return;
  window.__vkcLoaded = true;

  const TAG = "__videoKeys";
  let settings = VK.DEFAULTS;
  let keyMap = new Map(); // normalized key -> action id
  let enabled = true;

  // The site's hostname, even from inside an iframe from another domain.
  const topHost = (() => {
    if (window === window.top) return location.hostname;
    const a = location.ancestorOrigins;
    try {
      return a && a.length ? new URL(a[a.length - 1]).hostname : "";
    } catch (_) {
      return "";
    }
  })();

  function apply(s) {
    settings = s;
    keyMap = new Map();
    for (const [action, keys] of Object.entries(s.keys)) {
      for (const k of keys) keyMap.set(VK.normKey(k), action);
    }
    enabled = VK.siteOn(s, topHost);
    // The top frame tells the toolbar icon whether it's on for this tab.
    if (window === window.top) {
      try {
        chrome.runtime.sendMessage({ type: "vk-state", on: enabled }, () => void chrome.runtime.lastError);
      } catch (_) {}
    }
  }

  VK.load().then(apply);
  chrome.storage.onChanged.addListener((_c, area) => {
    if (area === "sync") VK.load().then(apply);
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && window === window.top) apply(settings);
  });

  // ---------- find the video ----------
  function findVideo() {
    let best = null;
    let bestScore = 0;
    for (const v of document.querySelectorAll("video")) {
      const r = v.getBoundingClientRect();
      const area = r.width * r.height;
      if (r.width < 120 || r.height < 70) continue; // skip hidden / ad pixels
      let score = area;
      if (!v.paused) score *= 2;
      if (v.readyState > 0) score *= 1.5;
      if (score > bestScore) {
        best = v;
        bestScore = score;
      }
    }
    return best;
  }

  // The element to make fullscreen: the player box around the video (keeps subtitles / overlays).
  function playerBox(v) {
    const vr = v.getBoundingClientRect();
    let el = v;
    let p = v.parentElement;
    while (p && p !== document.body && p !== document.documentElement) {
      const r = p.getBoundingClientRect();
      // Wrappers with no size (YouTube's video container is 0px tall) don't count: look past them.
      const collapsed = r.width < 2 || r.height < 2;
      if (!collapsed) {
        if (Math.abs(r.width - vr.width) > 4 || Math.abs(r.height - vr.height) > 4) break;
        el = p;
      }
      p = p.parentElement;
    }
    return el;
  }

  // The player's own fullscreen button, if it has one. Pressing it keeps the site's
  // controls and layout (YouTube, video.js, JW Player, Plyr and many custom players).
  const FS_BUTTONS = [
    ".ytp-fullscreen-button",
    ".vjs-fullscreen-control",
    ".jw-icon-fullscreen",
    "[data-plyr='fullscreen']",
    ".fp-fullscreen",
    "button[aria-label*='full screen' i]",
    "button[aria-label*='fullscreen' i]",
    "button[title*='full screen' i]",
    "button[title*='fullscreen' i]",
    "[role='button'][aria-label*='full screen' i]",
    "[role='button'][aria-label*='fullscreen' i]",
  ].join(",");

  function fullscreenButton(v) {
    const box = playerBox(v);
    // Look in the player box, then a couple of levels up (controls often sit beside the video).
    let scope = box;
    for (let i = 0; i < 3 && scope; i++) {
      const b = scope.querySelector(FS_BUTTONS);
      if (b) return b;
      if (scope.parentElement === document.body) break;
      scope = scope.parentElement;
    }
    return null;
  }

  // ---------- on-screen message ----------
  let osd = null;
  let osdTimer = 0;
  function show(v, text) {
    if (!settings.showOsd) return;
    const host = document.fullscreenElement || document.body || document.documentElement;
    if (!osd) {
      osd = document.createElement("div");
      osd.className = "vkc-osd";
    }
    if (osd.parentNode !== host) host.appendChild(osd);
    const r = v.getBoundingClientRect();
    osd.style.left = r.left + r.width / 2 + "px";
    osd.style.top = r.top + r.height / 2 + "px";
    osd.textContent = text;
    osd.classList.add("vkc-show");
    clearTimeout(osdTimer);
    osdTimer = setTimeout(() => osd.classList.remove("vkc-show"), 800);
  }

  const fmt = (s) => {
    s = Math.max(0, Math.floor(s || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = String(s % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
  };

  // ---------- actions on a video in this frame ----------
  function act(v, cmd, arg) {
    switch (cmd) {
      case "toggle":
        if (v.paused) {
          v.play().catch(() => {});
          show(v, "▶ Play");
        } else {
          v.pause();
          show(v, "❚❚ Pause");
        }
        break;
      case "seek": {
        const end = isFinite(v.duration) ? v.duration : Infinity;
        v.currentTime = Math.min(end, Math.max(0, v.currentTime + arg));
        show(v, `${arg > 0 ? "⏩ +" : "⏪ −"}${VK.fmtDuration(Math.abs(arg))}   ${fmt(v.currentTime)}`);
        break;
      }
      case "percent":
        if (isFinite(v.duration)) {
          v.currentTime = (v.duration * arg) / 100;
          show(v, `${arg}%   ${fmt(v.currentTime)}`);
        }
        break;
      case "volume":
        v.muted = false;
        v.volume = Math.min(1, Math.max(0, Math.round((v.volume + arg) * 100) / 100));
        show(v, `🔊 ${Math.round(v.volume * 100)}%`);
        break;
      case "mute":
        v.muted = !v.muted;
        show(v, v.muted ? "🔇 Muted" : `🔊 ${Math.round(v.volume * 100)}%`);
        break;
      case "speed": {
        const s = arg === 0 ? 1 : Math.min(4, Math.max(0.25, v.playbackRate + arg));
        v.playbackRate = s;
        show(v, `Speed ${s}x`);
        break;
      }
    }
  }

  // ---------- fullscreen ----------
  function toggleFullscreenHere(v) {
    const btn = fullscreenButton(v);
    if (document.fullscreenElement) {
      // Let the site leave fullscreen itself if it went fullscreen with its own button.
      if (btn && document.fullscreenElement.contains(btn)) btn.click();
      else document.exitFullscreen().catch(() => {});
      return;
    }
    // A parent page has this iframe fullscreen: ask it to leave fullscreen.
    if (window !== window.top && document.querySelector(".vkc-pseudo-fs")) {
      window.parent.postMessage({ [TAG]: "exit-fs" }, "*");
      return;
    }
    if (btn) {
      btn.click();
      // If the site's button didn't do it (some need a real pointer click), fall back.
      setTimeout(() => {
        if (!document.fullscreenElement) requestBoxFullscreen(v);
      }, 250);
      return;
    }
    requestBoxFullscreen(v);
  }

  function requestBoxFullscreen(v) {
    playerBox(v)
      .requestFullscreen()
      .catch(() => {
        // Not allowed in this frame (no allowfullscreen): ask the parent page to do it.
        if (window !== window.top) window.parent.postMessage({ [TAG]: "want-fs" }, "*");
      });
  }

  function iframeFor(source) {
    for (const f of document.querySelectorAll("iframe, frame")) {
      if (f.contentWindow === source) return f;
    }
    return null;
  }

  // Largest visible iframe on this page: where the player most likely is.
  function biggestFrame() {
    let best = null;
    let bestArea = 0;
    for (const f of document.querySelectorAll("iframe, frame")) {
      const r = f.getBoundingClientRect();
      if (r.width < 300 || r.height < 150) continue;
      if (r.width * r.height > bestArea) {
        best = f;
        bestArea = r.width * r.height;
      }
    }
    return best;
  }

  // Stretch the player (or the iframe holding it) over the whole screen, or undo that.
  function setPseudo(on) {
    if (!on) {
      document.querySelectorAll(".vkc-pseudo-fs").forEach((e) => e.classList.remove("vkc-pseudo-fs"));
      forChildren({ [TAG]: "pseudo", on: false });
      return;
    }
    const v = findVideo();
    if (v) {
      playerBox(v).classList.add("vkc-pseudo-fs");
      return;
    }
    const f = biggestFrame();
    if (f) {
      if (window !== window.top) f.classList.add("vkc-pseudo-fs");
      f.contentWindow.postMessage({ [TAG]: "pseudo", on: true }, "*");
    }
  }

  // When fullscreen ends (Esc or F), shrink the iframe content back.
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement) setPseudo(false);
  });

  // ---------- passing commands between frames ----------
  function forChildren(msg) {
    for (const f of document.querySelectorAll("iframe, frame")) {
      try {
        f.contentWindow && f.contentWindow.postMessage(msg, "*");
      } catch (_) {}
    }
  }

  function run(cmd, arg) {
    const v = findVideo();
    if (v) {
      if (cmd === "fullscreen") toggleFullscreenHere(v);
      else act(v, cmd, arg);
      return;
    }
    if (cmd === "fullscreen") {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
        return;
      }
      // Must happen right now, while the key press still counts as a user action.
      const f = biggestFrame();
      if (f) {
        f.requestFullscreen()
          .then(() => f.contentWindow.postMessage({ [TAG]: "pseudo", on: true }, "*"))
          .catch(() => {});
      }
      return;
    }
    forChildren({ [TAG]: "cmd", cmd, arg });
  }

  window.addEventListener("message", (e) => {
    const d = e.data;
    if (!d || typeof d !== "object" || !d[TAG]) return;

    if (d[TAG] === "cmd" && e.source === window.parent) {
      const v = findVideo();
      if (v) {
        act(v, d.cmd, d.arg);
      } else {
        forChildren(d);
      }
    } else if (d[TAG] === "want-fs") {
      // A child frame got the key but isn't allowed to go fullscreen itself.
      const frame = iframeFor(e.source);
      if (!frame) return;
      frame
        .requestFullscreen()
        .then(() => e.source.postMessage({ [TAG]: "pseudo", on: true }, "*"))
        .catch(() => {
          if (window !== window.top) window.parent.postMessage({ [TAG]: "want-fs" }, "*");
        });
    } else if (d[TAG] === "exit-fs") {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (window !== window.top) window.parent.postMessage({ [TAG]: "exit-fs" }, "*");
    } else if (d[TAG] === "pseudo" && e.source === window.parent) {
      setPseudo(!!d.on);
    }
  });

  const mayHaveVideo = () => !!findVideo() || !!biggestFrame();

  // ---------- keyboard ----------
  function isTyping(t) {
    if (!t || !(t instanceof Element)) return false;
    if (t.isContentEditable) return true;
    const tag = t.tagName;
    if (tag === "TEXTAREA" || tag === "SELECT") return true;
    if (tag === "INPUT") {
      const type = (t.type || "text").toLowerCase();
      return !["button", "checkbox", "radio", "range", "submit", "reset", "image", "color", "file"].includes(type);
    }
    return false;
  }

  // The key without modifiers. Option/Alt + letter types a symbol on Mac (Option+L is "¬"),
  // so for letters and digits use the physical key instead.
  function baseKey(e) {
    if (e.altKey && e.code) {
      if (e.code.startsWith("Key")) return e.code.slice(3).toLowerCase();
      if (e.code.startsWith("Digit")) return e.code.slice(5);
    }
    return VK.normKey(e.key);
  }

  function keyToCommand(e) {
    if (e.ctrlKey || e.metaKey) return null; // leave Ctrl / ⌘ shortcuts to the browser
    const action = keyMap.get(baseKey(e));

    // Long skip: modifier + a skip key (⌥/Alt or Shift, chosen in settings).
    const longMod = settings.longSeekMod === "shift" ? e.shiftKey && !e.altKey : e.altKey && !e.shiftKey;
    if (longMod && (action === "forward" || action === "back")) {
      return ["seek", action === "forward" ? settings.longSeek : -settings.longSeek];
    }
    if (e.altKey) return null; // other Alt combos stay with the page / browser

    const seek = settings.seek;
    const vol = settings.volStep / 100;
    switch (action) {
      case "toggle":
        return ["toggle"];
      case "forward":
        return ["seek", seek];
      case "back":
        return ["seek", -seek];
      case "volUp":
        return ["volume", vol];
      case "volDown":
        return ["volume", -vol];
      case "mute":
        return ["mute"];
      case "fullscreen":
        return ["fullscreen"];
      case "faster":
        return ["speed", 0.25];
      case "slower":
        return ["speed", -0.25];
      case "normalSpeed":
        return ["speed", 0];
    }
    if (settings.numberKeys && /^[0-9]$/.test(e.key)) return ["percent", Number(e.key) * 10];
    return null;
  }

  window.addEventListener(
    "keydown",
    (e) => {
      if (!enabled) return;
      if (isTyping(e.target) || isTyping(document.activeElement)) return;
      const c = keyToCommand(e);
      if (!c) return;
      // If nothing on this page (or its frames) could be a video, leave the key alone.
      if (!mayHaveVideo()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      run(c[0], c[1]);
    },
    true
  );

  // Swallow the matching keyup/keypress so the site's own player doesn't act twice.
  const swallow = (e) => {
    if (!enabled) return;
    if (isTyping(e.target) || isTyping(document.activeElement)) return;
    if (keyToCommand(e) && mayHaveVideo()) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  };
  window.addEventListener("keyup", swallow, true);
  window.addEventListener("keypress", swallow, true);
})();
