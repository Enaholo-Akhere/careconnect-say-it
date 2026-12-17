"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { sentKeyFor } from "@/lib/session";

/**
 * A reply notification opens /?chat=<id>. The chat's secret key lives only on
 * this device, so swap the id for it here and open the conversation.
 */
export function OpenChatFromNotification() {
  const router = useRouter();
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("chat");
    if (!id) return;
    const key = sentKeyFor(id);
    router.replace(key ? `/t/${key}` : "/");
  }, [router]);
  return null;
}
