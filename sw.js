const CACHE_NAME = "hamza-portfolio-v72";

const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=65",
  "./firebase-chat.js?v=65",
  "./script.js?v=66",
  "./images/HG.png",
  "./images/HG.svg",
  "./images/codev-brand.png",
  "./images/codev-logo.svg",
  "./images/imgHamza.png",
  "./images/imgNote.png",
  "./images/imgSave.png?v=2",
  "./images/imgTable.png",
  "./images/imgPortfolio.png",
  "./images/imgQuran.png",
  "./images/imgCodev.png",
  "./images/Services.png",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        STATIC_ASSETS.map((url) =>
          fetch(new Request(url, { cache: "no-store" }))
            .then((res) => (res && res.ok ? cache.put(url, res) : null))
            .catch(() => null)
        )
      )
    )
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : null))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);

  // NEVER intercept sub-projects hosted on the same domain
  const subProjects = ["/table", "/quran", "/note", "/codev", "/leon", "/restaurant", "/test"];
  if (subProjects.some((prefix) => requestUrl.pathname.startsWith(prefix))) {
    return;
  }

  if (event.request.url.includes("api.web3forms.com")) return;

  // External CDN assets: Cache-First with background fill
  if (requestUrl.origin !== self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (res && (res.status === 200 || res.type === "opaque")) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // Instant Cache-First + background refresh for splash & project images so first offline paint is immediate
  if (/\.(png|jpg|jpeg|svg|webp|ico)$/i.test(requestUrl.pathname)) {
    event.respondWith(
      caches.match(event.request, { ignoreSearch: true }).then((cached) => {
        const net = fetch(event.request).then((res) => {
          if (res && res.ok) caches.open(CACHE_NAME).then((c) => c.put(event.request, res.clone())).catch(() => {});
          return res;
        }).catch(() => null);
        return cached || net;
      })
    );
    return;
  }

  // Same-origin Portfolio files: NETWORK-FIRST with cache:"no-store" so normal F5 always sees latest deploy!
  event.respondWith(
    fetch(event.request, { cache: "no-store" })
      .then((networkResponse) => {
        if (networkResponse && networkResponse.ok) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(event.request, { ignoreSearch: true });
        if (cached) return cached;
        if (event.request.mode === "navigate") {
          return (await caches.match("./index.html")) || Response.error();
        }
        return Response.error();
      })
  );
});
