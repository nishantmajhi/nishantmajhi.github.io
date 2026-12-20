const CACHE_NAME = "betterhome-v1";

const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./favicon.ico",
  "./script.js",
  "./css/colors.css",
  "./css/style.css",
  "./img/background.png",
  "./img/Brave.svg",
  "./img/Brave%20-%20Light.svg",
  "./img/DuckDuckGo.svg",
  "./img/DuckDuckGo%20-%20Light.svg",
  "./img/Mojeek.svg",
  "./img/Mojeek%20-%20Light.svg",
  "./img/icons/icon-192.png",
  "./img/icons/icon-512.png",
  "./img/icons/icon-maskable-192.png",
  "./img/icons/icon-maskable-512.png",
  "./img/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches
      .match(request, { ignoreSearch: request.mode === "navigate" })
      .then((cached) => {
        if (cached) {
          return cached;
        }

        return fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === "basic") {
              const copy = response.clone();
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => {
            if (request.mode === "navigate") {
              return caches.match("./index.html");
            }
            return Response.error();
          });
      })
  );
});
