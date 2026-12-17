import type { Metadata } from "next";
import { Suspense } from "react";
import { PlusPage } from "@/components/PlusPage";

export const metadata: Metadata = {
  title: "Say It Plus",
  description: "Unlimited replies, approximate area, link visits, premium card themes and pinned favourites. One-off passes, nothing renews.",
  alternates: { canonical: "/plus" },
};

export default function Page() {
  // The page reads ?renew=1, which needs a Suspense boundary for static rendering.
  return (
    <Suspense>
      <PlusPage />
    </Suspense>
  );
}
