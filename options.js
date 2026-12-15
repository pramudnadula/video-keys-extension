/* global VK */
(() => {
  const $ = (id) => document.getElementById(id);
  let s = VK.DEFAULTS;
  let listening = null; // { action, button } while waiting for a key press

  // ---------- toast ----------
  let toastTimer = 0;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1600);
  }

  async function save(patch, msg = "Saved") {
    Object.assign(s, patch);
    await VK.save(patch);
    toast(msg);
  }

  // ---------- general ----------
  for (const id of ["enabled", "showOsd", "numberKeys"]) {
    $(id).addEventListener("change", (e) => save({ [id]: e.target.checked }));
  }

  // Segmented pickers. Numeric ones also have a "custom seconds" box next to them.
  function bindSegmented(id) {
    $(id).addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const v = "str" in b.dataset ? b.dataset.v : Number(b.dataset.v);
      save({ [id]: v });
      render();
    });
  }
  function renderSegmented(id) {
    for (const b of $(id).querySelectorAll("button")) {
      const v = "str" in b.dataset ? b.dataset.v : Number(b.dataset.v);
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(v === s[id]));
    }
  }
  function bindCustom(id) {
    const input = $(id + "Custom");
    const commit = () => {
      const v = VK.clampSeconds(input.value, null);
      if (v === null) {
        toast("Enter 1 to 3600 seconds");
        input.value = s[id];
        return;
      }
      if (v !== s[id]) save({ [id]: v }, `Set to ${VK.fmtDuration(v)}`);
      render();
    };
    input.addEventListener("change", commit);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") input.blur();
    });
  }
  function renderCustom(id) {
    const input = $(id + "Custom");
    if (document.activeElement !== input) input.value = s[id];
    const preset = [...$(id).querySelectorAll("button")].some((b) => Number(b.dataset.v) === s[id]);
    input.parentElement.classList.toggle("active", !preset);
  }
  bindSegmented("seek");
  bindSegmented("longSeek");
  bindSegmented("longSeekMod");
  bindSegmented("volStep");
  bindCustom("seek");
  bindCustom("longSeek");

  // ---------- shortcuts ----------
  function renderKeys() {
    const box = $("keys");
    box.textContent = "";
    for (const a of VK.ACTIONS) {
      const row = document.createElement("div");
      row.className = "krow";

      const label = document.createElement("div");
      label.className = "label";
      label.textContent = labelFor(a);
      row.appendChild(label);

      const chips = document.createElement("div");
      chips.className = "chips";
      const keys = s.keys[a.id] || [];
      for (const k of keys) {
        const chip = document.createElement("button");
        chip.className = "key";
        chip.textContent = VK.keyName(k);
        chip.title = "Remove " + VK.keyName(k);
        chip.addEventListener("click", () => removeKey(a.id, k));
        chips.appendChild(chip);
      }
      if (!keys.length) {
        const none = document.createElement("span");
        none.className = "muted none";
        none.textContent = "No key";
        chips.appendChild(none);
      }
      const add = document.createElement("button");
      add.className = "add";
      add.textContent = "+";
      add.title = "Add a key";
      add.addEventListener("click", () => startListening(a.id, add));
      chips.appendChild(add);
      row.appendChild(chips);

      box.appendChild(row);
    }
  }

  function labelFor(a) {
    if (a.id === "back") return `Skip back ${VK.fmtDuration(s.seek)}`;
    if (a.id === "forward") return `Skip forward ${VK.fmtDuration(s.seek)}`;
    if (a.id === "volUp") return `Volume up ${s.volStep}%`;
    if (a.id === "volDown") return `Volume down ${s.volStep}%`;
    return a.label;
  }

  function removeKey(action, key) {
    const keys = { ...s.keys, [action]: s.keys[action].filter((k) => k !== key) };
    save({ keys }, `Removed ${VK.keyName(key)}`);
    renderKeys();
  }

  function stopListening() {
    if (!listening) return;
    listening.button.classList.remove("listening");
    listening.button.textContent = "+";
    listening = null;
  }

  function startListening(action, button) {
    stopListening();
    listening = { action, button };
    button.classList.add("listening");
    button.textContent = "Press a key… (Esc to cancel)";
  }

  document.addEventListener(
    "keydown",
    (e) => {
      if (!listening) return;
      e.preventDefault();
      e.stopPropagation();
      const { action } = listening;
      const raw = e.key;
      if (raw === "Escape") return stopListening(), renderKeys();
      if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab", "Dead", "Unidentified"].includes(raw)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) {
        toast("Keys with Ctrl, Alt or ⌘ aren't supported");
        return;
      }
      if (s.numberKeys && /^[0-9]$/.test(raw)) {
        toast("Number keys are used for jumping. Turn that off first.");
        return;
      }
      const key = VK.normKey(raw);
      const keys = {};
      let movedFrom = null;
      for (const [a, list] of Object.entries(s.keys)) {
        const has = list.some((k) => VK.normKey(k) === key);
        if (has && a !== action) movedFrom = a;
        keys[a] = list.filter((k) => VK.normKey(k) !== key);
      }
      keys[action] = [...keys[action], key];
      stopListening();
      const from = movedFrom && VK.ACTIONS.find((x) => x.id === movedFrom).label;
      save({ keys }, from ? `${VK.keyName(key)} moved from “${from}”` : `Added ${VK.keyName(key)}`);
      renderKeys();
    },
    true
  );
  document.addEventListener("click", (e) => {
    if (listening && e.target !== listening.button) stopListening(), renderKeys();
  });

  $("resetKeys").addEventListener("click", () => {
    save({ keys: structuredClone(VK.DEFAULTS.keys) }, "Shortcuts reset");
    renderKeys();
  });

  // ---------- disabled sites ----------
  function renderSites() {
    const ul = $("sites");
    ul.textContent = "";
    if (!s.disabledSites.length) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "None. Video Keys works on every site.";
      ul.appendChild(li);
      return;
    }
    for (const host of s.disabledSites) {
      const li = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = host;
      const btn = document.createElement("button");
      btn.textContent = "Turn back on";
      btn.addEventListener("click", () => {
        save({ disabledSites: s.disabledSites.filter((h) => h !== host) }, `On for ${host}`);
        renderSites();
      });
      li.append(name, btn);
      ul.appendChild(li);
    }
  }

  function toHost(text) {
    text = text.trim().toLowerCase();
    if (!text) return "";
    try {
      return new URL(text.includes("://") ? text : "https://" + text).hostname;
    } catch (_) {
      return "";
    }
  }

  $("addSite").addEventListener("submit", (e) => {
    e.preventDefault();
    const host = toHost($("siteInput").value);
    if (!host) return toast("That doesn't look like a website");
    $("siteInput").value = "";
    if (s.disabledSites.includes(host)) return toast(`${host} is already off`);
    save({ disabledSites: [...s.disabledSites, host] }, `Off for ${host}`);
    renderSites();
  });

  // ---------- reset all ----------
  $("resetAll").addEventListener("click", async () => {
    if (!confirm("Reset all Video Keys settings to the defaults?")) return;
    await new Promise((r) => chrome.storage.sync.clear(r));
    s = structuredClone(VK.DEFAULTS);
    render();
    toast("All settings reset");
  });

  // ---------- render ----------
  function render() {
    $("enabled").checked = s.enabled;
    $("showOsd").checked = s.showOsd;
    $("numberKeys").checked = s.numberKeys;
    renderSegmented("seek");
    renderSegmented("longSeek");
    renderSegmented("longSeekMod");
    renderSegmented("volStep");
    renderCustom("seek");
    renderCustom("longSeek");
    for (const el of document.querySelectorAll("[data-mod-short]")) el.textContent = VK.modShort(s.longSeekMod);
    for (const el of document.querySelectorAll("[data-mod-name]")) el.textContent = VK.modName(el.dataset.modName);
    renderKeys();
    renderSites();
  }

  // Stay in sync if the popup changes something while this page is open.
  chrome.storage.onChanged.addListener((_c, area) => {
    if (area !== "sync" || listening) return;
    VK.load().then((n) => {
      s = n;
      render();
    });
  });

  VK.load().then((n) => {
    s = n;
    render();
  });
})();
