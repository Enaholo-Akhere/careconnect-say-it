/* Say It service worker: shows new-message notifications (Web Push) and opens
 * the right page when one is tapped. Plain JS, served as-is. */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  // Unread count on the app icon, where the phone supports it.
  if (typeof data.badge === "number" && self.navigator.setAppBadge) {
    (data.badge > 0 ? self.navigator.setAppBadge(data.badge) : self.navigator.clearAppBadge()).catch(() => undefined);
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "Say It 💌", {
      // Never the message itself: phones are often shared.
      body: data.body || "You have a new message.",
      tag: data.tag || "sayit",
      renotify: true,
      icon: "/icon-192.png",
      badge: "/badge-72.png",
      data: { url: data.url || "/inbox" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/inbox", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const open = windows.find((c) => new URL(c.url).origin === self.location.origin);
      if (open) {
        const moved = await open.navigate(target).catch(() => null);
        return (moved || open).focus();
      }
      return self.clients.openWindow(target);
    })(),
  );
});
