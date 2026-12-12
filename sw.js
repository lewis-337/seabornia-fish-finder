importScripts("./public-data-v12.js");
const VERSION = "seabornia-v13";
const PREFIX = "seabornia-";
const publicFeedPath = path => /\/data\/(conditions|tides|latest|marinas\/[^/]+|tide-stations\/[^/]+)\.json$/.test(path);
const guideCatalogPath = path => /\/data\/fishing-guides-v13\.json$/.test(path);
const validGuideCatalog = value => value?.schema_version === 1 && ["fish", "profiles", "sources"].every(k => value[k] && typeof value[k] === "object" && !Array.isArray(value[k]) && Object.keys(value[k]).length);
const updates = new Map();
async function serialize(key, operation) {
  const preceding = updates.get(key) || Promise.resolve();
  const pending = preceding.catch(() => {}).then(operation);
  updates.set(key, pending);
  try { return await pending; }
  finally { if (updates.get(key) === pending) updates.delete(key); }
}
const SHELL = [
  "./",
  "./index.html",
  "./styles-v13.css",
  "./chat-v11.css",
  "./fishing-chat-core-v11.js",
  "./fishing-chat-ui-v11.2.js",
  "./data/fishing-knowledge-v11.json",
  "./data/chat-config-v11.json",
  "./data/fishing-research.json",
  "./app-v13.js",
  "./fishing-guide-v13.js",
  "./data/fishing-guides-v13.json",
  "./images/rigs-v13/texas.svg",
  "./images/rigs-v13/octopus.svg",
  "./images/rigs-v13/bottom.svg",
  "./images/rigs-v13/egi.svg",
  "./images/rigs-v13/float.svg",
  "./images/rigs-v13/jig.svg",
  "./images/rigs-v13/jighead.svg",
  "./images/rigs-v13/kawahagi.svg",
  "./images/rigs-v13/komase.svg",
  "./images/rigs-v13/livebait.svg",
  "./images/rigs-v13/lure.svg",
  "./images/rigs-v13/metal.svg",
  "./images/rigs-v13/review.svg",
  "./images/rigs-v13/sabiki.svg",
  "./images/rigs-v13/squidbranch.svg",
  "./images/rigs-v13/tairaba.svg",
  "./images/rigs-v13/tenbin.svg",

  "./map-gestures.js",
  "./basemap-v10.js",
  "./vendor/leaflet-1.9.4/leaflet.js",
  "./vendor/leaflet-1.9.4/leaflet.css",
  "./marina-core-v10.js",
  "./marina-discovery-v12.js",
  "./data/marinas.json",
  "./data/marina-evidence.json",
  "./data/coast-regions.json",
  "./data/offline-packs.json",
  "./fish-areas-v10.js",
  "./data/area_depths.json",
  "./data/fish_areas.json",
  "./trip-conditions-v12.js",
  "./trip-ui-v12.js",
  "./trip-state-v12.js",
  "./public-data-v12.js",
  "./data/conditions.json",
  "./data/tides.json",
  "./manifest.webmanifest",
  "./data/latest.json",
  "./data/photo_manifest.json",
  "./icons/compass-v7.svg",
  "./icons/chevron-v8.svg",
  "./icons/compass-v7-32.png",
  "./icons/compass-v7-180.png",
  "./icons/compass-v7-192.png",
  "./icons/compass-v7-512.png",
  "./icons/compass-v7-maskable-512.png",
];
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then(async (cache) => {
        await cache.addAll(SHELL);
        const guideResponse = await cache.match(new URL("./data/fishing-guides-v13.json", self.registration.scope).href);
        let guide;
        try { guide = await guideResponse.json(); } catch {}
        if (!validGuideCatalog(guide)) throw new Error("Installation guide unavailable");
        // Installation also fetches JSON. Validate it and retain the newest
        // healthy old copy before activation removes the retired shell cache.
        const oldKeys = (await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== VERSION);
        for (const name of SHELL) {
          const url = new URL(name, self.registration.scope);
          if (!publicFeedPath(url.pathname)) continue;
          const response = await cache.match(url.href);
          let value;
          try { value = await response.clone().json(); } catch {}
          let healthy = SeaborniaPublicData.validFeed(value, url.pathname);
          const headers = new Headers(response?.headers);
          for (const oldKey of oldKeys) {
            const saved = await (await caches.open(oldKey)).match(url.href);
            if (!saved) continue;
            let previous;
            try { previous = await saved.json(); } catch { continue; }
            if (!SeaborniaPublicData.validFeed(previous, url.pathname)) continue;
            if (!healthy) { value = previous; headers.set("X-Seabornia-Cache", "offline"); healthy = true; }
            else value = SeaborniaPublicData.mergePublic(previous, value);
          }
          if (!healthy) throw new Error("Installation feed unavailable");
          headers.delete("content-length"); headers.delete("content-encoding");
          await cache.put(url.href, new Response(JSON.stringify(value), { headers }));
        }
        const manifest = await cache.match(
          new URL("./data/photo_manifest.json", self.registration.scope).href,
        );
        const data = await manifest.json();
        const photos = [
          ...new Set(
            Object.values(data.images || {})
              .filter(
                (row) =>
                  row.ok &&
                  row.license &&
                  /^images\/fish\/[\w-]+\.jpg$/.test(row.local),
              )
              .map((row) => "./" + row.local),
          ),
        ];
        await cache.addAll(photos);
      })
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith(PREFIX) &&
                key !== VERSION &&
                key !== "seabornia-marina-packs-v8",
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin)
    return;
  const key = url.origin + url.pathname;
  const live =
    event.request.mode === "navigate" ||
    /\/(data\/.*\.json|index\.html|sw\.js|manifest\.webmanifest)$/.test(
      url.pathname,
    );
  const fromNetwork = async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    let response;
    try {
      response = await fetch(event.request, { signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
    if (!response.ok) throw new Error("HTTP " + response.status);
    // A temporary feed outage must not overwrite a newer saved collection.
    if (response.headers.get("X-Seabornia-Cache") === "offline") {
      const saved = await fromCache();
      if (!saved) return response;
      const fallback = new Response(saved.body, { headers: saved.headers });
      fallback.headers.set("X-Seabornia-Cache", "offline");
      return fallback;
    }
    return serialize(key, async () => {
      if (guideCatalogPath(url.pathname)) {
        let incoming;
        try { incoming = await response.clone().json(); } catch {}
        if (!validGuideCatalog(incoming)) {
          const saved = await fromCache();
          if (!saved) throw new Error("Invalid guide catalogue");
          const headers = new Headers(saved.headers);
          headers.set("X-Seabornia-Cache", "offline");
          return new Response(saved.body, { headers });
        }
      }
      // The merge and write share a per-URL queue across all controlled tabs.
      if (publicFeedPath(url.pathname)) {
        const saved = await fromCache();
        let incoming;
        try { incoming = await response.clone().json(); } catch {}
        if (!SeaborniaPublicData.validFeed(incoming, url.pathname)) {
          if (!saved) throw new Error("Invalid public feed");
          const headers = new Headers(saved.headers);
          headers.set("X-Seabornia-Cache", "offline");
          return new Response(saved.body, { headers });
        }
        if (saved) {
          let previous;
          try { previous = await saved.clone().json(); } catch {}
          if (previous && !incoming) {
            const headers = new Headers(saved.headers);
            headers.set("X-Seabornia-Cache", "offline");
            return new Response(saved.body, { headers });
          }
          if (previous && incoming) {
            const merged = SeaborniaPublicData.mergePublic(previous, incoming);
            const headers = new Headers(response.headers);
            headers.delete("content-length"); headers.delete("content-encoding");
            response = new Response(JSON.stringify(merged), { status: response.status, headers });
          }
        }
      }
      const cache = await caches.open(VERSION);
      await cache.put(key, response.clone());
      return response;
    });
  };
  const fromCache = async () => {
    const own = await (await caches.open(VERSION)).match(key);
    if (own) return own;
    if (
      /\/(data\/.*\.json|images\/maps\/J\d{2}-\d{4}\.jpg)$/.test(url.pathname)
    )
      return (await caches.open("seabornia-marina-packs-v8")).match(key);
  };
  if (live) {
    event.respondWith(
      fromNetwork().catch(async () => {
        const cached = await fromCache();
        if (cached) {
          const offline = new Response(cached.body, {
            status: cached.status,
            statusText: cached.statusText,
            headers: cached.headers,
          });
          offline.headers.set("X-Seabornia-Cache", "offline");
          return offline;
        }
        if (event.request.mode === "navigate") {
          const shell = await (
            await caches.open(VERSION)
          ).match(new URL("./index.html", self.registration.scope).href);
          if (shell) return shell;
        }
        return Response.error();
      }),
    );
  } else {
    event.respondWith(fromCache().then((cached) => cached || fromNetwork()));
  }
});
