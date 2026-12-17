import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentDone } from "@/components/PaymentDone";

export const metadata: Metadata = { title: "Payment", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Suspense fallback={<p className="py-20 text-center text-ink-soft">Confirming your payment…</p>}>
      <PaymentDone />
    </Suspense>
  );
}
