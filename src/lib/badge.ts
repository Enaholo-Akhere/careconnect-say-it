/**
 * Unread messages on the app icon (installed app, where the phone supports it)
 * and in the tab title. Quietly does nothing elsewhere.
 */
const BASE_TITLE = /^\(\d+\)\s*/;

export const showUnread = (n: number) => {
  if (typeof document !== "undefined") {
    const title = document.title.replace(BASE_TITLE, "");
    document.title = n > 0 ? `(${n > 99 ? "99+" : n}) ${title}` : title;
  }
  if (typeof navigator === "undefined") return;
  const nav = navigator as Navigator & { setAppBadge?: (n?: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
  if (n > 0) nav.setAppBadge?.(n).catch(() => undefined);
  else nav.clearAppBadge?.().catch(() => undefined);
};
