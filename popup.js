/* global VK */
(async () => {
  const $ = (id) => document.getElementById(id);
  let s = await VK.load();

  // The current tab's site. activeTab lets the popup read it without extra permissions.
  let host = "";
  let supported = false;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = new URL(tab.url);
    supported = url.protocol === "http:" || url.protocol === "https:" || url.protocol === "file:";
    host = url.protocol === "file:" ? "" : url.hostname;
  } catch (_) {}

  function render() {
    const builtin = VK.builtinOff(host);
    const siteDisabled = !!builtin || (host && s.disabledSites.includes(host));
    const on = supported && s.enabled && !siteDisabled;

    $("host").textContent = supported ? host || "Local file" : "Not available on this page";
    $("siteOn").checked = supported && !siteDisabled;
    $("siteOn").disabled = !supported || !host || !s.enabled || !!builtin;
    $("allOn").checked = s.enabled;

    $("status").textContent = on ? "ON" : "OFF";
    $("status").className = "status " + (on ? "on" : "off");

    const note = $("note");
    if (builtin) {
      note.hidden = false;
      note.textContent = builtin.reason;
    } else if (!supported) {
      note.hidden = false;
      note.textContent = "Chrome doesn't let extensions run on its own pages (like chrome:// and the Web Store).";
    } else if (!s.enabled) {
      note.hidden = false;
      note.textContent = "Turned off on all sites.";
    } else {
      note.hidden = true;
    }

    // Shortcut list
    const list = $("list");
    list.textContent = "";
    // Key lists hold stored key values; strings starting with "=" are shown as written.
    const rows = [];
    for (const a of VK.ACTIONS) {
      let label = a.label;
      if (a.id === "back") label = `Back ${VK.fmtDuration(s.seek)}`;
      if (a.id === "forward") label = `Forward ${VK.fmtDuration(s.seek)}`;
      rows.push([label, s.keys[a.id] || []]);
      if (a.id === "forward" && (s.keys.back.length || s.keys.forward.length)) {
        const pair = [s.keys.back[0], s.keys.forward[0]].filter(Boolean).map(VK.keyName).join(" ");
        rows.push([`Long skip ${VK.fmtDuration(s.longSeek)}`, ["=" + VK.modShort(s.longSeekMod) + " +", "=" + pair]]);
      }
    }
    if (s.numberKeys) rows.push(["Jump to 0–90%", ["=0–9"]]);
    for (const [label, keys] of rows) {
      if (!keys.length) continue;
      const row = document.createElement("div");
      row.className = "srow";
      const name = document.createElement("span");
      name.textContent = label;
      const ks = document.createElement("span");
      ks.className = "keys";
      for (const k of keys) {
        const kb = document.createElement("kbd");
        kb.className = "key";
        kb.textContent = k.startsWith("=") && k.length > 1 ? k.slice(1) : VK.keyName(k);
        ks.appendChild(kb);
      }
      row.append(name, ks);
      list.appendChild(row);
    }
    document.querySelector(".shortcuts").classList.toggle("off", !on);
  }

  $("siteOn").addEventListener("change", async (e) => {
    const disabledSites = e.target.checked
      ? s.disabledSites.filter((h) => h !== host)
      : [...new Set([...s.disabledSites, host])];
    s.disabledSites = disabledSites;
    render();
    await VK.save({ disabledSites });
  });

  $("allOn").addEventListener("change", async (e) => {
    s.enabled = e.target.checked;
    render();
    await VK.save({ enabled: s.enabled });
  });

  $("openSettings").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
    window.close();
  });

  render();
})();
