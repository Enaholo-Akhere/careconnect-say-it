"use client";

import { useState } from "react";
import Link from "next/link";
import { ShineBorder } from "@/components/ui/shine-border";
import { naira, startUnlockCheckout } from "@/lib/sayitApi";
import { setPendingUnlock } from "@/lib/session";

const SHINE = ["#7f52f5", "#feb60d", "#14b8a6"];

/** The owner ran out of free replies: Say It Plus. */
export function PlusUpsell({ max, canBuy }: { max: number; canBuy: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-surface p-5 text-center shadow-lg">
      <ShineBorder shineColor={SHINE} borderWidth={2} />
      <p className="text-3xl" aria-hidden>
        ✨
      </p>
      <p className="mt-1 font-black text-ink">You&apos;ve used your {max} free replies</p>
      {canBuy ? (
        <>
          <p className="mt-1 text-sm text-ink-soft">Say It Plus gives you unlimited replies in every chat, and more.</p>
          <Link href="/plus" className="mt-4 inline-block rounded-full bg-secondary-600 px-6 py-3 font-extrabold text-white">
            Get Say It Plus
          </Link>
        </>
      ) : (
        <p className="mt-1 text-sm text-ink-soft">Say It Plus is for people aged 18 and over. Your friend can unlock this chat from their side.</p>
      )}
    </div>
  );
}

/** A sender ran out of free messages: unlock this one chat, no account needed. */
export function UnlockChat({ chatKey, to, max, price }: { chatKey: string; to: string; max: number; price: number }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      const { link, txRef } = await startUnlockCheckout(chatKey, email.trim());
      setPendingUnlock({ key: chatKey, txRef });
      window.location.assign(link);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't start the payment.");
      setBusy(false);
    }
  };

  return (
    <form
      className="relative space-y-3 overflow-hidden rounded-3xl bg-surface p-5 text-center shadow-lg"
      onSubmit={(e) => {
        e.preventDefault();
        void pay();
      }}
    >
      <ShineBorder shineColor={SHINE} borderWidth={2} />
      <p className="text-3xl" aria-hidden>
        🔓
      </p>
      <div>
        <p className="font-black text-ink">You&apos;ve sent your {max} free messages</p>
        <p className="mt-1 text-sm text-ink-soft">
          Unlock this chat for {naira(price)} to keep talking with {to}. They still won&apos;t know it&apos;s you.
        </p>
      </div>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email for your receipt"
        autoComplete="email"
        className="w-full rounded-2xl border border-primary-200 px-4 py-3 text-base outline-none focus:border-secondary-500"
      />
      <p className="text-xs text-ink-soft">Only for the receipt. It&apos;s never shown to {to} and never used for marketing.</p>
      <button type="submit" disabled={busy} className="w-full rounded-full bg-secondary-600 px-6 py-3.5 font-extrabold text-white disabled:opacity-50">
        {busy ? "Opening payment…" : `Unlock for ${naira(price)}`}
      </button>
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      <p className="text-xs text-ink-soft">One-off payment through Flutterwave. Nothing renews.</p>
    </form>
  );
}
