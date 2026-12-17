"use client";

import { useEffect, useRef, useState } from "react";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import Link from "next/link";
import { randomTip } from "@/lib/healthTips";
import { CARD_THEMES } from "@/lib/card";
import { markShared } from "@/lib/sayitApi";

/** Preview of a message as a WhatsApp Status card, with share and download. */
export function CardPanel({
  message,
  reply,
  prompt,
  handle,
  plus = false,
  onClose,
}: {
  message: string;
  reply?: string;
  prompt?: string;
  handle: string;
  /** Say It Plus unlocks the premium themes. */
  plus?: boolean;
  onClose: () => void;
}) {
  const [theme, setTheme] = useState<string>("classic");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tip, setTip] = useState<string>(() => randomTip());
  const [withReply, setWithReply] = useState(Boolean(reply));
  const [ready, setReady] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      const { drawSayItCard } = await import("@/lib/card");
      if (!canvasRef.current || !live) return;
      await drawSayItCard(canvasRef.current, {
        message,
        reply: withReply ? reply : undefined,
        prompt,
        handle,
        tip,
        theme,
        fontFamily: getComputedStyle(document.body).fontFamily,
      });
      if (!live) return;
      setReady(true);
      setCanShareFiles(Boolean(navigator.canShare?.({ files: [new File([""], "p.png", { type: "image/png" })] })));
    })();
    return () => {
      live = false;
    };
  }, [message, reply, withReply, prompt, handle, tip, theme]);

  const share = async () => {
    if (!canvasRef.current) return;
    const { shareSayItCard } = await import("@/lib/card");
    const r = await shareSayItCard(canvasRef.current, handle, tip);
    if (r !== "cancelled") markShared("card");
    setStatus(
      r === "shared" ? "Shared! Pick WhatsApp → My Status to post it." : r === "downloaded" ? "Image saved. Post it to your Status from your gallery." : null,
    );
  };
  const download = async () => {
    if (!canvasRef.current) return;
    const { downloadSayItCard } = await import("@/lib/card");
    await downloadSayItCard(canvasRef.current, handle);
    markShared("card");
    setStatus("Image saved.");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal aria-label="Share this message as a card">
      <div className="max-h-[100svh] w-full max-w-md space-y-4 overflow-y-auto rounded-t-[2rem] bg-surface p-6 shadow-2xl sm:rounded-[2rem]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-ink">Share as a card</h2>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full bg-primary-50 text-ink" aria-label="Close">
            ✕
          </button>
        </div>
        <div className="mx-auto w-48 overflow-hidden rounded-2xl shadow-xl ring-4 ring-secondary-500/20">
          <canvas
            ref={canvasRef}
            className={`block aspect-[9/16] h-auto w-full bg-secondary-600 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
            role="img"
            aria-label="Card preview"
          />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2" role="radiogroup" aria-label="Card theme">
          {CARD_THEMES.map((t) => {
            const lockedTheme = t.plus && !plus;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={theme === t.id}
                aria-label={lockedTheme ? `${t.name} (Say It Plus)` : t.name}
                title={lockedTheme ? `${t.name}: Say It Plus` : t.name}
                disabled={lockedTheme}
                onClick={() => setTheme(t.id)}
                className={`relative size-9 rounded-full ring-offset-2 ring-offset-surface transition ${theme === t.id ? "ring-2 ring-secondary-600" : ""} ${lockedTheme ? "opacity-45" : ""}`}
                style={{ background: `linear-gradient(135deg, ${t.stops.join(", ")})` }}
              >
                {lockedTheme && (
                  <span className="absolute -right-1 -bottom-1 text-xs" aria-hidden>
                    🔒
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {!plus && (
          <p className="text-center text-xs text-ink-soft">
            More themes with{" "}
            <Link href="/plus" className="font-bold text-secondary-600">
              Say It Plus
            </Link>
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
          {reply && (
            <label className="flex items-center gap-2 rounded-full bg-primary-50 px-3 py-2 font-bold text-ink">
              <input type="checkbox" checked={withReply} onChange={(e) => setWithReply(e.target.checked)} className="size-4 accent-secondary-600" />
              Include my reply
            </label>
          )}
          <button type="button" onClick={() => setTip(randomTip())} className="rounded-full bg-primary-50 px-3 py-2 font-bold text-primary-700">
            💡 Another health tip
          </button>
        </div>
        <ShimmerButton
          onClick={share}
          disabled={!ready}
          background="linear-gradient(135deg,#7f52f5,#0b6f67)"
          className="w-full py-4 text-base font-extrabold"
        >
          {canShareFiles ? "Share to WhatsApp Status 📲" : "Save image for your Status 📲"}
        </ShimmerButton>
        <button
          type="button"
          onClick={download}
          disabled={!ready}
          className="w-full rounded-full bg-surface px-4 py-3 text-sm font-extrabold text-secondary-600 ring-1 ring-secondary-500/30"
        >
          Download image
        </button>
        {status && (
          <p className="text-center text-sm text-ink-soft" role="status">
            {status}
          </p>
        )}
      </div>
    </div>
  );
}
