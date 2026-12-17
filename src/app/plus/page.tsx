import type { Metadata } from "next";
import { PlusPage } from "@/components/PlusPage";

export const metadata: Metadata = {
  title: "Say It Plus",
  description: "Unlimited replies, approximate area, premium card themes and pinned favourites. One-off passes, nothing renews.",
  alternates: { canonical: "/plus" },
};

export default function Page() {
  return <PlusPage />;
}
