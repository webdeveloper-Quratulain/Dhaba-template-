/* Service worker: offline menu + faster repeat visits */
const VERSION = "v1";
const STATIC = "static-" + VERSION;
const PAGES = "pages-" + VERSION;
const IMAGES = "images-" + VERSION;
const KEEP = [STATIC, PAGES, IMAGES];
const MAX_IMAGES = 80;

const OFFLINE_HTML =
    '<!doctype html><html><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>Offline</title></head>" +
    '<body style="font-family:system-ui,sans-serif;background:#FFF7ED;color:#292524;' +
    'display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:24px">' +
    "<div><div style=\"font-size:56px\">📡</div>" +
    "<h1>You are offline</h1><p>Connect to the internet and try again.</p>" +
    "<h1>آپ آف لائن ہیں</h1><p>انٹرنیٹ سے جڑیں اور دوبارہ کوشش کریں۔</p></div></body></html>";

self.addEventListener("install", (event) => {
    self.skipWaiting();
    // Save the home page and menu right away so they work offline
    event.waitUntil(
        caches.open(PAGES).then((cache) =>
            Promise.allSettled(["/", "/menu"].map((u) => cache.add(u)))
        )
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        (async () => {
            const keys = await caches.keys();
            await Promise.all(keys.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k)));
            await self.clients.claim();
        })()
    );
});

async function trim(name, max) {
    const cache = await caches.open(name);
    const keys = await cache.keys();
    if (keys.length > max) {
        await Promise.all(keys.slice(0, keys.length - max).map((k) => cache.delete(k)));
    }
}

async function networkFirst(req) {
    const cache = await caches.open(PAGES);
    try {
        const res = await fetch(req);
        if (res && res.ok && !res.redirected) cache.put(req, res.clone());
        return res;
    } catch (err) {
        const hit = (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true }));
        return (
            hit ||
            new Response(OFFLINE_HTML, {
                status: 200,
                headers: { "Content-Type": "text/html; charset=utf-8" },
            })
        );
    }
}

async function cacheFirst(req, name) {
    const cache = await caches.open(name);
    const hit = await cache.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res && res.ok) cache.put(req, res.clone());
    return res;
}

async function staleWhileRevalidate(req, name, max) {
    const cache = await caches.open(name);
    const hit = await cache.match(req);
    const network = fetch(req)
        .then((res) => {
            if (res && (res.ok || res.type === "opaque")) {
                cache.put(req, res.clone()).then(() => trim(name, max));
            }
            return res;
        })
        .catch(() => null);
    return hit || (await network) || Response.error();
}

self.addEventListener("fetch", (event) => {
    const req = event.request;
    if (req.method !== "GET") return;

    const url = new URL(req.url);
    const sameOrigin = url.origin === self.location.origin;

    // Never cache the admin panel, APIs, orders or checkout
    if (
        sameOrigin &&
        (url.pathname.startsWith("/api/") ||
            url.pathname.startsWith("/admin") ||
            url.pathname.startsWith("/order/") ||
            url.pathname === "/checkout")
    ) {
        return;
    }

    // Next.js internal navigation data: let the network handle it
    if (url.searchParams.has("_rsc") || req.headers.get("RSC")) return;

    if (req.mode === "navigate") {
        event.respondWith(networkFirst(req));
        return;
    }

    if (sameOrigin && url.pathname.startsWith("/_next/static/")) {
        event.respondWith(cacheFirst(req, STATIC));
        return;
    }

    if (req.destination === "image" || (sameOrigin && url.pathname.startsWith("/_next/image"))) {
        event.respondWith(staleWhileRevalidate(req, IMAGES, MAX_IMAGES));
    }
});