// Lets the installed game open without a connection.
// It always tries for the newest version first, and uses the copy on the phone only when the web is slow or missing.
const STORE = "last-light", WAIT = 4000;
const FILES = ["./", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
const PAGE = new URL("./", self.location).href;

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(STORE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== "GET" || !url.href.startsWith(PAGE)) return;
  // The address can end in extras like ?seed=18. It's the same page.
  const main = url.pathname === new URL(PAGE).pathname, key = main ? PAGE : url.origin + url.pathname;
  const fresh = fetch(url.href, { cache: "no-cache" }).then(async (r) => {
    if (r.ok) await (await caches.open(STORE)).put(key, r.clone());
    return r;
  });
  const saved = () => caches.match(key);
  const slow = new Promise((done) => setTimeout(done, WAIT)).then(saved);
  e.respondWith(Promise.race([fresh, slow.then((r) => r ?? fresh)]).catch(async () => (await saved()) ?? Response.error()));
  e.waitUntil(fresh.catch(() => {}));
});
