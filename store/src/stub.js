// Screenshot-only stand-in for the chrome.* APIs, so the real popup and
// settings pages can be rendered outside the extension. Not shipped.
(() => {
  const store = {};
  window.chrome = {
    storage: {
      sync: { get: (_k, cb) => cb({}), set: (_p, cb) => cb && cb(), clear: (cb) => cb && cb() },
      onChanged: { addListener() {} },
    },
    tabs: { query: async () => [{ url: "https://www.example.com/watch/episode-1" }] },
    runtime: { openOptionsPage() {}, sendMessage() {}, lastError: null },
  };
  void store;
})();
