"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { BorderBeam } from "@/components/ui/border-beam";
import { BlurFade } from "@/components/ui/blur-fade";
import { getMe, getPrices, naira, startPlusCheckout, type Prices } from "@/lib/sayitApi";
import { getSayItSession, type SayItProfile } from "@/lib/session";

const PERKS = [
  ["💬", "Unlimited replies", "Free chats stop at a few messages each. With Plus, every chat keeps going, for you and your friends."],
  ["📍", "Approximate area", "See roughly which state a message came from, like “≈ Lagos, Nigeria”. Never the exact place, never who sent it."],
  ["👀", "Link visits", "See how many people opened your link this week and this month."],
  ["🎨", "6 premium card themes", "Sunset, Ocean, Midnight gold, Rose, Forest and Aurora for your WhatsApp Status cards."],
  ["📌", "Pin favourites", "Keep the messages you love at the top of your inbox."],
] as const;

export function PlusPage() {
  const [prices, setPrices] = useState<Prices | null>(null);
  const [profile, setProfile] = useState<SayItProfile | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // From the "Plus ends soon" reminder.
  const renew = useSearchParams().get("renew") === "1";

  useEffect(() => {
    const s = getSayItSession();
    setSignedIn(Boolean(s)); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage after hydration
    if (s) {
      setProfile(s.profile);
      getMe().then(setProfile).catch(() => undefined);
    }
    getPrices()
      .then(setPrices)
      .catch(() => setError("Couldn't load prices. Please refresh."));
  }, []);

  const buy = async (plan: "plus7" | "plus30") => {
    setBusy(plan);
    setError(null);
    try {
      const { link } = await startPlusCheckout(plan);
      window.location.assign(link);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't start the payment.");
      setBusy(null);
    }
  };

  const passes = prices?.products.filter((p) => p.id !== "unlock") ?? [];
  // The 30-day pass against buying 7-day passes for the same days.
  const week = passes.find((p) => p.id === "plus7");
  const saving = (p: { id: string; amount: number; days: number }) =>
    week && p.id !== week.id ? Math.round((1 - p.amount / ((week.amount / week.days) * p.days)) * 100) : 0;
  const active = profile?.plus?.active;
  const tooYoung = profile?.plus && !profile.plus.canBuy;

  return (
    <div className="space-y-6">
      <BlurFade blur="0px">
        <section className="space-y-3 pt-2 text-center">
          <p className="mx-auto w-fit rounded-full bg-accent/25 px-4 py-1.5 text-xs font-black tracking-widest text-ink uppercase">Say It Plus ✨</p>
          <h1 className="text-4xl leading-tight font-black text-ink">{renew ? "Renew your Plus" : "Keep the kind words flowing"}</h1>
          <p className="text-ink-soft">
            Free chats allow {prices?.freeMessagesPerSide ?? 2} messages each side. Plus makes every chat unlimited, with a few extras.
          </p>
          {active && profile?.plus?.until && (
            <p className="mx-auto w-fit rounded-full bg-primary-100 px-4 py-2 text-sm font-bold text-primary-700">
              You have Plus until {new Date(profile.plus.until).toLocaleDateString(undefined, { day: "numeric", month: "long" })}. A new pass adds to it.
            </p>
          )}
        </section>
      </BlurFade>

      <ul className="grid gap-3">
        {PERKS.map(([icon, title, text]) => (
          <li key={title} className="flex gap-3 rounded-3xl bg-surface p-4 shadow-sm ring-1 ring-primary-100">
            <span className="text-2xl" aria-hidden>
              {icon}
            </span>
            <span>
              <span className="block font-black text-ink">{title}</span>
              <span className="block text-sm text-ink-soft">{text}</span>
            </span>
          </li>
        ))}
      </ul>

      <section aria-label="Passes" className="grid grid-cols-2 gap-3">
        {passes.length === 0 && !error && <p className="col-span-2 py-6 text-center text-ink-soft">Loading prices…</p>}
        {passes.map((p) => {
          const best = p.id === "plus30";
          return (
            <div key={p.id} className={`relative overflow-hidden rounded-3xl bg-surface p-5 text-center shadow-lg ${best ? "" : "ring-1 ring-primary-100"}`}>
              {best && <BorderBeam size={90} duration={7} colorFrom="#feb60d" colorTo="#7f52f5" borderWidth={2} />}
              {best && (
                <p className="mb-1 text-[11px] font-black tracking-widest text-secondary-600 uppercase">
                  Best value{saving(p) > 0 ? ` · save ${saving(p)}%` : ""}
                </p>
              )}
              <p className="text-sm font-bold text-ink-soft">{p.days} days</p>
              <p className="text-3xl font-black text-ink">{naira(p.amount)}</p>
              <p className="mt-1 text-xs text-ink-soft">≈ {naira(Math.round(p.amount / p.days))} a day</p>
              {signedIn && !tooYoung && (
                <button
                  type="button"
                  onClick={() => buy(p.id as "plus7" | "plus30")}
                  disabled={Boolean(busy)}
                  className={`mt-4 w-full rounded-full px-4 py-3 text-sm font-extrabold disabled:opacity-50 ${
                    best ? "bg-secondary-600 text-white" : "bg-primary-50 text-secondary-600"
                  }`}
                >
                  {busy === p.id ? "Opening…" : "Get it"}
                </button>
              )}
            </div>
          );
        })}
      </section>

      {signedIn === false && (
        <Link href="/inbox" className="block rounded-full bg-secondary-600 px-6 py-3.5 text-center font-extrabold text-white">
          Sign in with Google to get Plus
        </Link>
      )}
      {tooYoung && (
        <p className="rounded-2xl bg-primary-50 px-4 py-3 text-center text-sm font-bold text-ink">
          Say It Plus is for people aged {prices?.adultAge ?? 18} and over. Your free Say It link keeps working as normal.
        </p>
      )}
      {error && (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-center text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <ul className="space-y-1 text-center text-xs text-ink-soft">
        <li>
          One-off payment through Flutterwave. Nothing renews automatically. See the{" "}
          <Link href="/terms" className="font-bold underline underline-offset-2">
            terms
          </Link>
          .
        </li>
        <li>For ages {prices?.adultAge ?? 18}+. Plus never reveals who sent a message.</li>
        <li>Areas are estimated from the internet connection and can be wrong.</li>
      </ul>
    </div>
  );
}
