"use client";

import { request } from "@/lib/api";

/**
 * Say It notifications (Web Push). The server wakes this device when a message
 * arrives, even with the site closed. On iPhone and iPad this needs iOS 16.4+
 * and Say It added to the Home Screen.
 */

export type PushState = "on" | "off" | "denied" | "unsupported" | "ios-home-screen";

const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

export const pushSupported = () =>
  typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

/** Why this device can't turn notifications on, or null if it can. */
export const pushBlocker = (): Exclude<PushState, "on" | "off"> | null => {
  if (typeof window === "undefined") return "unsupported";
  if (!pushSupported()) return isIos() && !isStandalone() ? "ios-home-screen" : "unsupported";
  if (Notification.permission === "denied") return "denied";
  return null;
};

let registration: Promise<ServiceWorkerRegistration | null> | null = null;
const worker = () => {
  registration ??= navigator.serviceWorker.register("/sw.js").catch(() => null);
  return registration;
};

const keyBytes = (base64: string) => {
  const raw = atob((base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

/** This browser's subscription, made if needed. Asks for permission, so call it from a tap. */
const subscription = async (): Promise<PushSubscription> => {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error(permission === "denied" ? "denied" : "dismissed");
  if (!(await worker())) throw new Error("unsupported");
  // A just-registered worker is still installing, and the browser refuses to
  // subscribe until it's active: wait for it.
  const reg = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Notifications are still getting ready. Please try again.")), 10_000)),
  ]);
  const { publicKey } = await request<{ publicKey: string | null }>("/push/public-key");
  if (!publicKey) throw new Error("unsupported");
  const key = keyBytes(publicKey);
  let sub = await reg.pushManager.getSubscription();
  const current = sub?.options.applicationServerKey;
  if (sub && current && !new Uint8Array(current).every((b, i) => b === key[i])) {
    await sub.unsubscribe();
    sub = null;
  }
  return sub ?? reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
};

/** The current subscription's address, without asking for anything. */
export const currentEndpoint = async () => {
  if (!pushSupported() || Notification.permission !== "granted") return null;
  const reg = await navigator.serviceWorker.getRegistration("/");
  return (await reg?.pushManager.getSubscription())?.endpoint ?? null;
};

/** This device's subscription to send to the server. Asks for permission, so call it from a tap. */
export const deviceSubscription = async () => (await subscription()).toJSON();

/** A short, human reason for a failed attempt. */
export const pushErrorText = (e: unknown) => {
  const m = e instanceof Error ? e.message : "";
  if (m === "denied") return "Notifications are blocked for Say It. Allow them in your browser's site settings, then try again.";
  if (m === "dismissed") return "Notifications weren't allowed. Tap again when you're ready.";
  if (m === "unsupported") return "This browser can't show Say It notifications.";
  return e instanceof Error && e.message ? e.message : "Couldn't turn notifications on. Please try again.";
};

export const IOS_HINT = "On iPhone, add Say It to your Home Screen first (Share → Add to Home Screen), then open it from there.";

/** Remembers, on this device, which notifications are on ("owner" or a conversation key). */
const FLAG = "sayit:push";
const flags = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(FLAG) || "[]");
  } catch {
    return [];
  }
};
export const pushFlag = (id: string) => flags().includes(id);
export const setPushFlag = (id: string, on: boolean) => {
  const next = flags().filter((x) => x !== id);
  if (on) next.unshift(id);
  localStorage.setItem(FLAG, JSON.stringify(next.slice(0, 60)));
};
