"use client";

import { useEffect, useState } from "react";
import { deviceSubscription, IOS_HINT, pushBlocker, pushErrorText, pushFlag, setPushFlag, currentEndpoint } from "@/lib/push";

type Props = {
  /** What this switch is for on this device: "owner", or a conversation's key. */
  id: string;
  on: (sub: PushSubscriptionJSON) => Promise<unknown>;
  off: (endpoint: string) => Promise<unknown>;
  label: string;
  /** "row": a settings switch. "chip": a small button under a chat. */
  look?: "row" | "chip";
};

/** Turns Say It notifications on or off for one purpose on this device. */
export function NotifyButton({ id, on, off, label, look = "row" }: Props) {
  const [enabled, setEnabled] = useState(false);
  const [blocker, setBlocker] = useState<ReturnType<typeof pushBlocker>>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    // After hydration: browser features and this device's choice.
    const b = pushBlocker();
    setBlocker(b); // eslint-disable-line react-hooks/set-state-in-effect -- browser-only
    setEnabled(!b && pushFlag(id) && Notification.permission === "granted");
  }, [id]);

  const toggle = async (next: boolean) => {
    setBusy(true);
    setNote(null);
    try {
      if (next) {
        await on(await deviceSubscription());
        setNote("Notifications are on for this device.");
      } else {
        const endpoint = await currentEndpoint();
        if (endpoint) await off(endpoint);
      }
      setPushFlag(id, next);
      setEnabled(next);
    } catch (e) {
      setNote(pushErrorText(e));
      setBlocker(pushBlocker());
    } finally {
      setBusy(false);
    }
  };

  if (blocker === "unsupported") return null;
  const hint = blocker === "ios-home-screen" ? IOS_HINT : blocker === "denied" ? pushErrorText(new Error("denied")) : note;

  if (look === "chip") {
    return (
      <div className="space-y-1 text-center">
        <button
          type="button"
          disabled={busy || Boolean(blocker)}
          onClick={() => void toggle(!enabled)}
          aria-pressed={enabled}
          className={`rounded-full px-4 py-2 text-sm font-extrabold transition disabled:opacity-60 ${
            enabled ? "bg-primary-50 text-primary-700 ring-1 ring-primary-200" : "bg-secondary-600 text-white hover:brightness-110"
          }`}
        >
          {busy ? "One moment…" : enabled ? "🔔 You'll be told when they reply · Turn off" : `🔔 ${label}`}
        </button>
        {hint && (
          <p className="text-xs text-ink-soft" role="status">
            {hint}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <label className={`flex items-center justify-between gap-3 ${blocker || busy ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}>
        <span className="font-bold text-ink">{label}</span>
        <input
          type="checkbox"
          role="switch"
          checked={enabled}
          disabled={busy || Boolean(blocker)}
          onChange={(e) => void toggle(e.target.checked)}
          className="peer sr-only"
        />
        <span className="relative h-7 w-12 shrink-0 rounded-full bg-primary-100 transition peer-checked:bg-secondary-600 peer-focus-visible:ring-4 peer-focus-visible:ring-secondary-500/30 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
      </label>
      {hint && (
        <p className="text-xs text-ink-soft" role="status">
          {hint}
        </p>
      )}
    </div>
  );
}
