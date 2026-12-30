const CACHE_NAME = "habitrack-elite-v4";
const BUILD_ASSETS = [];
const APP_SHELL = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/brand/favicon.svg",
  "/brand/logo-mark.svg",
  "/brand/logo-full.svg",
  "/brand/logo-mono.svg",
  "/brand/icon-192.png",
  "/brand/icon-512.png",
  "/brand/icon-maskable-512.png",
  "/brand/profile-sub-logo.jpg",
  "/brand/profile-sub-logo.gif",
  "/brand/profile-sub-logo-animated.svg",
  "/images/hero-poster.svg",
  "/images/cat-strength.svg",
  "/images/cat-cardio.svg",
  "/images/cat-mobility.svg",
  "/images/cat-nutrition.svg",
  "/images/empty-habits.svg",
  "/images/mindset-victory.jpg",
  "/images/mindset-focus.jpg",
  "/images/mindset-noise.jpg",
  ...BUILD_ASSETS
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, clone));
          return res;
        })
        .catch(() => caches.match("/index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((res) => {
          if (!res || res.status !== 200 || res.type !== "basic") return res;
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, clone));
          return res;
        })
        .catch(() => Response.error());
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      const existing = clients.find((c) => c.url.includes(self.location.origin));
      if (existing) return existing.focus();
      return self.clients.openWindow("/habits");
    })
  );
});
