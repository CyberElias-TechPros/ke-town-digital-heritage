/**
 * KE Kingdom service worker — Next.js edition.
 *
 * Ported from the Vite SPA worker:
 *   • /_next/static + /images are hashed/immutable → cache-first
 *   • /api responses → network-first with a JSON offline fallback
 *   • page navigations are NEVER cached (Next serves per-route HTML/RSC)
 *   • background sync + push + offline queues kept from the original
 */
const CACHE_VERSION = "v4.0.0-next";
const STATIC_CACHE = `ke-kingdom-static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `ke-kingdom-runtime-${CACHE_VERSION}`;
const API_CACHE = `ke-kingdom-api-${CACHE_VERSION}`;

const STATIC_ASSETS = ["/manifest.json", "/favicon.ico", "/images/keicon.png"];

/* ------------------------------ install/activate ---------------------------- */

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
      .catch((error) => console.error("[SW] install:", error)),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => ![STATIC_CACHE, RUNTIME_CACHE, API_CACHE].includes(name))
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

/* --------------------------------- strategies ------------------------------- */

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(RUNTIME_CACHE);
    cache.put(request, response.clone());
  }
  return response;
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok && request.method === "GET") {
      const cache = await caches.open(API_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) return cached;
    return new Response(JSON.stringify({ error: "Offline", message: "No internet connection" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return; // writes always hit the network

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache page navigations or the realtime probe.
  if (request.mode === "navigate" || url.pathname.startsWith("/api/realtime")) return;

  if (url.pathname.startsWith("/api/")) {
    const cacheable = ["/api/news", "/api/events", "/api/gallery", "/api/posts/trending", "/api/marketplace/trending"];
    if (cacheable.some((p) => url.pathname.startsWith(p))) {
      event.respondWith(networkFirst(request));
    }
    return;
  }

  if (url.pathname.startsWith("/_next/static") || url.pathname.startsWith("/images/")) {
    event.respondWith(cacheFirst(request));
  }
});

/* ------------------------------- offline queue ------------------------------ */

self.addEventListener("sync", (event) => {
  if (event.tag === "sync-posts") event.waitUntil(syncOfflinePosts());
  if (event.tag === "sync-messages") event.waitUntil(syncOfflineMessages());
});

async function syncOfflinePosts() {
  const posts = await getOfflineData("offline-posts");
  for (const post of posts) {
    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${post.token}` },
        body: JSON.stringify(post.data),
      });
      if (response.ok) await removeOfflineData("offline-posts", post.id);
    } catch (error) {
      console.error("[SW] Failed to sync post:", post.id, error);
    }
  }
}

async function syncOfflineMessages() {
  const messages = await getOfflineData("offline-messages");
  for (const message of messages) {
    try {
      const response = await fetch(`/api/conversations/${message.conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${message.token}` },
        body: JSON.stringify(message.data),
      });
      if (response.ok) await removeOfflineData("offline-messages", message.id);
    } catch (error) {
      console.error("[SW] Failed to sync message:", message.id, error);
    }
  }
}

/* ---------------------------------- push ----------------------------------- */

self.addEventListener("push", (event) => {
  let payload = { title: "KE Town", message: "" };
  try {
    payload = event.data ? event.data.json() : payload;
  } catch {
    /* plain text push */
  }
  event.waitUntil(
    self.registration.showNotification(payload.title || "KE Town", {
      body: payload.message ?? "",
      icon: "/images/keicon.png",
      tag: payload.id,
      data: { link: payload.link },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link = event.notification.data?.link;
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ("focus" in client) {
          if (link) client.navigate(link);
          return client.focus();
        }
      }
      return clients.openWindow(link || "/");
    }),
  );
});

/* ------------------------------- IndexedDB helpers -------------------------- */

const DB_NAME = "ke-kingdom-offline";
const DB_VERSION = 1;

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("offline-posts")) db.createObjectStore("offline-posts", { keyPath: "id" });
      if (!db.objectStoreNames.contains("offline-messages")) db.createObjectStore("offline-messages", { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getOfflineData(storeName) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const store = tx.objectStore(storeName);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function removeOfflineData(storeName, id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
