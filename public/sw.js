// The shop is no longer an installable app. This replaces the old helper on buyers' phones:
// it clears what was saved and removes itself. The admin app uses /admin-sw.js.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("asaaz-v")).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister()),
  );
});
