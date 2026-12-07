/**
 * Cleanup Service Worker
 * Replaces legacy cache-first Service Workers (e.g. invoicely-offline-v1) that pinned stale
 * index.html and caused 404 errors for hashed Vite JS/CSS bundles after redeployments.
 *
 * On activation, this worker deletes all caches, unregisters itself, and reloads open tabs
 * so browsers immediately fetch the fresh deployment directly from the network.
 */

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cacheKeys = await caches.keys();
        await Promise.all(cacheKeys.map((key) => caches.delete(key)));
      } catch {
        // Ignore cache cleanup errors
      }

      try {
        await self.clients.claim();
      } catch {
        // Ignore claim errors
      }

      try {
        await self.registration.unregister();
      } catch {
        // Ignore unregister errors
      }

      try {
        const windowClients = await self.clients.matchAll({
          type: "window",
          includeUncontrolled: true,
        });
        for (const client of windowClients) {
          if ("navigate" in client) {
            client.navigate(client.url).catch(() => {});
          }
        }
      } catch {
        // Ignore navigation errors
      }
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
