const CACHE = "smarthome-pro-v1";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
);

function isUncacheable(url) {
  const path = url.pathname.toLowerCase();
  if (path.startsWith("/api/")) return true;
  if (path.includes("stripe") || path.includes("checkout") || path.includes("payment")) return true;
  if (url.searchParams.has("session_id") || url.searchParams.has("success") || url.searchParams.has("canceled")) {
    return true;
  }
  return false;
}

// Network first, falling back to cache when offline. Never caches API or payment responses.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (isUncacheable(url)) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || Response.error()))
  );
});

self.addEventListener("push", (e) => {
  const n = e.data?.json()?.notification;
  if (n) e.waitUntil(self.registration.showNotification(n.title, { body: n.body }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow("/security"));
});
