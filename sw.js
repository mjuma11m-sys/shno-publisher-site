/* Salfa Studio service worker: works offline for pages already visited.
   Pages: network first, cached copy if offline, offline.html as last resort.
   Static assets: stale-while-revalidate. Data JSON: network first. Never touched: other origins
   (Supabase, YouTube, fonts), POST requests, video files, studio.html (always live), requests that carry credentials
   (Authorization header, auth/OAuth query params) and responses marked no-store/private/Set-Cookie. */
const V = "salfa-v10";
const SHELL = ["/", "/episodes.html", "/offline.html", "/assets/site.css", "/assets/u.css", "/assets/icon-192.png", "/assets/offline.js", "/favicon.ico"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
const SENS = /[?&#](code|token|access_token|refresh_token|id_token|state|apikey|key|session)=/i;
const put = (req, res) => {
  if (!res || !res.ok || res.type !== "basic" || res.status !== 200) return res;
  const cc = res.headers.get("Cache-Control") || "";
  if (/no-store|private/i.test(cc) || res.headers.has("Set-Cookie")) return res;
  const c = res.clone(); caches.open(V).then((x) => x.put(req, c)); return res;
};
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (r.headers.has("Authorization") || SENS.test(u.search + u.hash) || r.cache === "no-store") return;
  if (u.pathname.startsWith("/media/") || u.pathname === "/studio.html" || u.pathname === "/callback.html") return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then((res) => put(r, res)).catch(() =>
      caches.match(r, { ignoreSearch: true }).then((m) => m || caches.match("/offline.html"))));
    return;
  }
  if (u.pathname.startsWith("/data/") || u.pathname === "/assets/schedule.js" || u.pathname.endsWith(".json") || u.pathname.endsWith(".xml")) {
    e.respondWith(fetch(r).then((res) => put(r, res)).catch(() => caches.match(r)));
    return;
  }
  if (u.pathname.startsWith("/assets/") || u.pathname === "/favicon.ico") {
    // stale-while-revalidate: show the cached copy now, fetch the new one for next time (so CSS/JS updates arrive)
    e.respondWith(caches.match(r).then((m) => {
      const net = fetch(r).then((res) => put(r, res)).catch(() => m);
      return m || net;
    }));
  }
});
/* DW-167 r7: Web Push (sent by the salfa-push edge function; only same-origin paths are opened) */
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  const t = String(d.title || "سالفة ستوديو").slice(0, 80);
  e.waitUntil(self.registration.showNotification(t, { body: String(d.body || "").slice(0, 160), icon: "/assets/icon-192.png", badge: "/assets/icon-96.png", dir: "rtl", lang: "ar", data: { url: /^\/[^\/]|^\/$/.test(d.url || "") ? d.url : "/" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const u = new URL((e.notification.data && e.notification.data.url) || "/", location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((cs) => { for (const c of cs) { if (c.url === u && "focus" in c) return c.focus(); } return self.clients.openWindow(u); }));
});
