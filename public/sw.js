// Offline support for the cookbook. Plain JS, served as-is from the site root.
//
// - App shell (index.html + its JS/CSS): fetched fresh when online, cached for offline.
// - Hashed files under assets/: never change, so served from cache once seen.
// - Recipe data (index, per-recipe JSON, nutrition): fresh when online, cached copy offline.
//   Every recipe is downloaded in the background, so ones you haven't opened work offline too.
// Only same-origin GET requests are handled; GitHub API calls and images pass straight through.

const CACHE = "cookbook-v1";
const SCOPE = self.registration.scope; // e.g. https://host/cookbook/
const url = (path) => new URL(path, SCOPE).href;
// Look up by URL alone: a cached file is the same whoever asks for it, and matching on
// Vary headers makes <script> requests miss entries that were stored by fetch().
const lookup = (cache, target) =>
  cache.match(typeof target === "string" ? target : target.url, { ignoreVary: true });

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function precache() {
  const cache = await caches.open(CACHE);
  const shell = await fetch(SCOPE, { cache: "no-cache" });
  if (!shell.ok) throw new Error(`shell: ${shell.status}`);
  const html = await shell.clone().text();
  await cache.put(SCOPE, shell);
  const assets = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map((m) => url(m[1]));
  await cache.addAll([...assets, url("favicon.svg")]);
  // Drop JS/CSS from older deploys.
  for (const req of await cache.keys()) {
    if (req.url.includes("/assets/") && !assets.includes(req.url)) await cache.delete(req);
  }
  // Data is best-effort: the app still installs if any of this fails.
  await warmData(cache).catch(() => {});
}

// GitHub Pages lets browsers reuse files for 10 minutes without checking. Data and the
// app shell are always revalidated instead (a cheap "not modified" when nothing changed),
// so a new deploy shows up on the next load. Hashed assets never change and skip this.
const REVALIDATE = { cache: "no-cache" };

async function fetchAndCache(cache, target, options = REVALIDATE) {
  const res = await fetch(target, options);
  if (res.ok) await cache.put(target, res.clone());
  return res;
}

async function warmData(cache) {
  const indexRes = await fetchAndCache(cache, url("recipe-index.json"));
  if (indexRes.ok) await warmRecipes(cache, await indexRes.json());
  const manifestRes = await fetchAndCache(cache, url("nutrition/manifest.json"));
  if (manifestRes.ok) {
    const { foodsPath } = await manifestRes.json();
    const foodsUrl = url(`nutrition/${foodsPath}`);
    if (!(await lookup(cache, foodsUrl))) await fetchAndCache(cache, foodsUrl);
  }
  await fetchAndCache(cache, url("data/nutrition-mappings.json"));
}

/** Download recipes that are missing from the cache or older than the index says. */
async function warmRecipes(cache, index) {
  await Promise.allSettled(index.map(async (entry) => {
    const target = url(`recipes/${encodeURIComponent(entry.slug)}.json`);
    const cached = await lookup(cache, target);
    if (cached) {
      const copy = await cached.json().catch(() => null);
      if (copy && copy.updated === entry.updated) return;
    }
    await fetchAndCache(cache, target);
  }));
}

async function networkFirst(cache, target) {
  try {
    const res = await fetch(target, REVALIDATE);
    if (res.ok) await cache.put(target, res.clone());
    return res;
  } catch (err) {
    const cached = await lookup(cache, target);
    if (cached) return cached;
    throw err;
  }
}

async function cacheFirst(cache, request) {
  return (await lookup(cache, request)) ?? fetchAndCache(cache, request.url, {});
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const target = new URL(request.url);
  if (target.origin !== self.location.origin || !target.href.startsWith(SCOPE)) return;

  const isFile = /\.[a-z0-9]+$/i.test(target.pathname);
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Page loads (any route, e.g. /recipe/soup) get the app shell.
    if (request.mode === "navigate" && !isFile) return networkFirst(cache, SCOPE);
    if (target.pathname.includes("/assets/")) return cacheFirst(cache, request);
    const res = await networkFirst(cache, request.url);
    if (res.ok && target.href === url("recipe-index.json")) {
      event.waitUntil(res.clone().json().then((index) => warmRecipes(cache, index)).catch(() => {}));
    }
    return res;
  })());
});
