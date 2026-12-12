const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

function publicStub(name) {
  if (/data\/fishing-guides-v13\.json/.test(name)) return JSON.parse(fs.readFileSync("data/fishing-guides-v13.json", "utf8"));
  if (/data\/latest\.json/.test(name)) return {schema_version:2,areas:[],reports:[],tag:"fresh"};
  if (/data\/conditions\.json|data\/marinas\/.*-conditions\.json/.test(name)) return {schema_version:1,areas:{}};
  if (/data\/tides\.json|data\/tide-stations\//.test(name)) return {schema_version:1,days:{}};
  return null;
}
function worker({ offline = false, stalled = false, packagedFallback = false, foreign = new Map(), network = null } = {}) {
  const handlers = {},
    saved = new Map(),
    deleted = [],
    added = [];
  const cache = {
    addAll: async (names) => {
      for (const name of names) {
        added.push(name);
        const key = new URL(name, "https://example.com/fishing/").href;
        saved.set(
          key,
          new Response(
            name.endsWith("photo_manifest.json")
              ? JSON.stringify({
                  images: {
                    good: {
                      ok: true,
                      license: "CC BY",
                      local: "images/fish/0.jpg",
                    },
                    shared: {
                      ok: true,
                      license: "CC BY",
                      local: "images/fish/0.jpg",
                    },
                    unknown: { ok: true, local: "images/fish/1.jpg" },
                  },
                })
              : publicStub(name) ? JSON.stringify(publicStub(name)) : "shell",
          ),
        );
      }
    },
    match: async (key) => saved.get(key)?.clone(),
    put: async (key, value) => saved.set(key, value),
  };
  const context = {
    URL,
    Response,
    Headers,
    AbortController,
    setTimeout: stalled ? (callback) => { queueMicrotask(callback); return 0; } : setTimeout,
    clearTimeout: stalled ? () => {} : clearTimeout,
    self: {
      location: { origin: "https://example.com" },
      registration: { scope: "https://example.com/fishing/" },
      skipWaiting: async () => {},
      clients: { claim: async () => {} },
      addEventListener: (name, fn) => (handlers[name] = fn),
    },
    caches: {
      open: async () => cache,
      match: async (key) => (saved.get(key) || foreign.get(key))?.clone(),
      keys: async () => [
        "unrelated-app",
        "seabornia-v4",
        "seabornia-v4.1",
        "seabornia-v4.2",
        "seabornia-v5.0",
        "seabornia-v6.0",
      ],
      delete: async (key) => deleted.push(key),
    },
    fetch: async (_request, options) => {
      if (network) return network(_request, options);
      if (offline) throw Error("offline");
      if (stalled) return new Promise((_resolve, reject) => {
        options.signal.addEventListener("abort", () => reject(Error("network timeout")), { once: true });
      });
      if (packagedFallback) return new Response("release copy", { headers: { "X-Seabornia-Cache": "offline" } });
      return new Response(publicStub(_request.url) ? JSON.stringify(publicStub(_request.url)) : "fresh");
    },
  };
  context.importScripts = (name) => vm.runInNewContext(fs.readFileSync(name.replace(/^\.\//, ""), "utf8"), context);
  vm.runInNewContext(fs.readFileSync("sw.js", "utf8"), context);
  const request = async (path, mode = "cors") => {
    let response;
    handlers.fetch({
      request: {
        method: "GET",
        url: "https://example.com/fishing/" + path,
        mode,
      },
      respondWith: (value) => (response = value),
    });
    return await response;
  };
  return { handlers, saved, deleted, added, request };
}

test("offline refresh finds JSON cached under a different timestamp", async () => {
  const live = worker();
  await live.request("data/latest.json?ts=1");
  const offline = worker({ offline: true });
  offline.saved.set(
    "https://example.com/fishing/data/latest.json",
    live.saved.get("https://example.com/fishing/data/latest.json"),
  );
  assert.equal(
    (await (await offline.request("data/latest.json?ts=2")).json()).tag,
    "fresh",
  );
});

test("a stalled network falls back to cached public JSON", async () => {
  const app = worker({ stalled: true });
  app.saved.set("https://example.com/fishing/data/fishing-research.json", new Response('{"saved":true}'));
  const response = await app.request("data/fishing-research.json");
  assert.equal(response.headers.get("X-Seabornia-Cache"), "offline");
  assert.deepEqual(await response.json(), { saved: true });
});

test("a packaged fallback preserves the last collected copy and its offline label", async () => {
  const app = worker({ packagedFallback: true });
  const path = "data/latest.json";
  const savedKey = "https://example.com/fishing/" + path;
  const firstVisit = await app.request(path);
  assert.equal(firstVisit.headers.get("X-Seabornia-Cache"), "offline");
  assert.equal(await firstVisit.text(), "release copy");
  app.saved.set(savedKey, new Response("newer collection"));
  const returning = await app.request(path);
  assert.equal(returning.headers.get("X-Seabornia-Cache"), "offline");
  assert.equal(await returning.text(), "newer collection");
  assert.equal(await app.saved.get(savedKey).clone().text(), "newer collection");
});

test("activation preserves other apps caches on the same origin", async () => {
  const app = worker();
  let done;
  app.handlers.activate({ waitUntil: (value) => (done = value) });
  await done;
  assert.deepEqual(app.deleted, [
    "seabornia-v4",
    "seabornia-v4.1",
    "seabornia-v4.2",
    "seabornia-v5.0",
    "seabornia-v6.0",
  ]);
});

test("online navigation updates a previously cached app shell", async () => {
  const app = worker();
  app.saved.set("https://example.com/fishing/index.html", new Response("old"));
  assert.equal(
    await (await app.request("index.html", "navigate")).text(),
    "fresh",
  );
});

test("install caches the new modules, data and licensed catalogue images", async () => {
  const app = worker();
  let done;
  app.handlers.install({ waitUntil: (value) => (done = value) });
  await done;
  assert.equal(
    app.added.filter((x) => x === "./images/fish/0.jpg").length,
    1,
    "shared representative photos must not break cache.addAll with duplicate keys",
  );
  for (const asset of [
    "./app-v13.js",
    "./fishing-guide-v13.js",
    "./data/fishing-guides-v13.json",
    "./images/rigs-v13/texas.svg",
    "./styles-v13.css",
    "./chat-v11.css",
    "./fishing-chat-core-v11.js",
    "./fishing-chat-ui-v11.2.js",
    "./data/fishing-knowledge-v11.json",
    "./data/fishing-research.json",
    "./map-gestures.js",
    "./basemap-v10.js",
    "./vendor/leaflet-1.9.4/leaflet.js",
    "./trip-conditions-v12.js",
    "./trip-ui-v12.js",
    "./trip-state-v12.js",
    "./public-data-v12.js",
    "./fish-areas-v10.js",
    "./marina-core-v10.js",
    "./marina-discovery-v12.js",
    "./data/marinas.json",
    "./data/area_depths.json",
    "./data/fish_areas.json",
    "./icons/compass-v7-maskable-512.png",
    "./data/conditions.json",
    "./data/tides.json",
    "./data/latest.json",
    "./data/photo_manifest.json",
    "./images/fish/0.jpg",
  ])
    assert.ok(app.added.includes(asset), asset);
  assert.ok(!app.added.includes("./images/fish/1.jpg"));
});
test("offline navigation to an uncached path falls back to the app shell", async () => {
  const app = worker({ offline: true });
  app.saved.set(
    "https://example.com/fishing/index.html",
    new Response("app shell"),
  );
  assert.equal(
    await (await app.request("unknown", "navigate")).text(),
    "app shell",
  );
});
test("cached JSON is explicitly labelled so checking a cache cannot imply a fresh collection", async () => {
  const app = worker({ offline: true });
  app.saved.set(
    "https://example.com/fishing/data/latest.json",
    new Response("{}"),
  );
  assert.equal(
    (await app.request("data/latest.json?ts=999")).headers.get(
      "X-Seabornia-Cache",
    ),
    "offline",
  );
});

// A retired worker can finish a request after activation and recreate its old cache.
test("current worker never reads a retired worker cache", async () => {
  const foreign = new Map([
    [
      "https://example.com/fishing/app-v6.js",
      new Response("stale retired asset"),
    ],
  ]);
  const app = worker({ foreign });
  assert.equal(await (await app.request("app-v6.js")).text(), "fresh");
});
test('old successful catch and tide responses do not roll persisted offline data back', async()=>{
  const newest={schema_version:2,last_success:'2026-12-06T12:00:00Z',reports:[{id:'new'}],areas:[]};
  const stale={...newest,last_success:'2026-12-06T10:00:00Z',reports:[{id:'old'}]};
  const w=worker({network:async()=>new Response(JSON.stringify(stale))});
  const key='https://example.com/fishing/data/latest.json';w.saved.set(key,new Response(JSON.stringify(newest)));
  assert.equal((await (await w.request('data/latest.json')).json()).reports[0].id,'new');assert.equal((await w.saved.get(key).clone().json()).reports[0].id,'new');
  const currentTides={schema_version:1,checkedAt:'2026-12-06T12:00:00Z',days:{'2026-12-06':{fetchedAt:'2026-12-06T12:00:00Z',name:'keep'}}};
  const t=worker({network:async()=>new Response(JSON.stringify({schema_version:1,checkedAt:'2026-12-06T10:00:00Z',days:{}}))});const tk='https://example.com/fishing/data/tides.json';t.saved.set(tk,new Response(JSON.stringify(currentTides)));
  assert.equal((await (await t.request('data/tides.json')).json()).days['2026-12-06'].name,'keep');
});
test('concurrent delayed feed responses are merged and saved in one per-URL queue',async()=>{
  let first;let n=0;const w=worker({network:async()=>{const at=++n;if(at===1)await new Promise(r=>first=r);return new Response(JSON.stringify({schema_version:2,last_success:`2026-12-06T${at===1?'10':'12'}:00:00Z`,reports:[{id:at===1?'old':'new'}],areas:[]}));}});
  const delayed=w.request('data/latest.json?ts=1');await Promise.resolve();const fresh=await w.request('data/latest.json?ts=2');assert.equal((await fresh.json()).reports[0].id,'new');first();await delayed;assert.equal((await w.saved.get('https://example.com/fishing/data/latest.json').clone().json()).reports[0].id,'new');
});
test('valid JSON error objects cannot replace healthy forecast, catch or tide cache entries', async()=>{
 for (const [name,good] of [['conditions',{schema_version:1,areas:{marina:{weather:{fetchedAt:'2026-12-06',hours:[]}}}}],['latest',{schema_version:2,areas:[],reports:[{id:'keep'}]}],['tides',{schema_version:1,days:{day:{name:'keep'}}}]]) {
  for (const bad of [{},{error:'temporarily unavailable'}]) {
   const app=worker({network:async()=>new Response(JSON.stringify(bad))});const key=`https://example.com/fishing/data/${name}.json`;app.saved.set(key,new Response(JSON.stringify(good)));
   const r=await app.request(`data/${name}.json`);assert.equal(r.headers.get('X-Seabornia-Cache'),'offline');assert.deepEqual(await r.json(),good);assert.deepEqual(await app.saved.get(key).clone().json(),good);
  }
 }
});

test("HTTP200 login HTML and error JSON cannot replace a saved guide catalogue", async () => {
  for (const body of ['<html>Sign in</html>', '{"error":"unavailable"}', '{}']) {
    const app = worker({ network: async () => new Response(body) });
    const url = "https://example.com/fishing/data/fishing-guides-v13.json";
    const good = publicStub(url);app.saved.set(url, new Response(JSON.stringify(good)));
    const response = await app.request("data/fishing-guides-v13.json");
    assert.equal(response.headers.get("X-Seabornia-Cache"), "offline");
    assert.deepEqual(await response.json(),good);
    assert.deepEqual(await (await app.saved.get(url).clone()).json(),good);
  }
});
