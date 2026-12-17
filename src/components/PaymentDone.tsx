"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getMe, verifyPayment, type PaymentResult } from "@/lib/sayitApi";
import { getPendingUnlock, getSayItSession, setPendingUnlock } from "@/lib/session";

/** Flutterwave sends people back here; the payment is confirmed with the server before anything changes. */
export function PaymentDone() {
  const params = useSearchParams();
  const router = useRouter();
  const [state, setState] = useState<{ ok: boolean; text: string; result?: PaymentResult } | null>(null);

  useEffect(() => {
    const txRef = params.get("tx_ref");
    const transactionId = params.get("transaction_id");
    const status = params.get("status");
    if (!txRef || !transactionId || status === "cancelled") {
      setState({ ok: false, text: "The payment was cancelled. You haven't been charged." }); // eslint-disable-line react-hooks/set-state-in-effect -- reads the return URL once
      return;
    }
    let tries = 0;
    const check = async () => {
      try {
        const result = await verifyPayment(transactionId, txRef);
        if (result.product === "unlock") {
          const pending = getPendingUnlock();
          setPendingUnlock(null);
          if (pending?.txRef === txRef) {
            router.replace(`/t/${pending.key}`);
            return;
          }
          setState({ ok: true, text: "Chat unlocked! Open it again from “Conversations you started”.", result });
          return;
        }
        if (getSayItSession()) await getMe().catch(() => undefined);
        setState({ ok: true, text: "You have Say It Plus ✨ Every chat is now unlimited.", result });
      } catch (e) {
        // Flutterwave can take a moment to confirm.
        if (++tries < 4) setTimeout(check, 2500);
        else setState({ ok: false, text: e instanceof Error ? e.message : "We couldn't confirm the payment." });
      }
    };
    void check();
  }, [params, router]);

  return (
    <div className="space-y-4 rounded-[2rem] bg-surface p-8 text-center shadow-xl ring-1 ring-primary-100">
      <p className="text-5xl" aria-hidden>
        {state === null ? "⏳" : state.ok ? "🎉" : "😕"}
      </p>
      <h1 className="text-xl font-black text-ink">{state === null ? "Confirming your payment…" : state.text}</h1>
      {state && !state.ok && <p className="text-sm text-ink-soft">If money left your account, it will be applied automatically within a few minutes.</p>}
      {state && (
        <Link href="/inbox" className="inline-block rounded-full bg-secondary-600 px-6 py-3 font-extrabold text-white">
          Go to my inbox
        </Link>
      )}
    </div>
  );
}
