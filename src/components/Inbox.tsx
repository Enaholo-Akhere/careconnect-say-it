"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ApiError } from "@/lib/api";
import {
  blockThread, deleteAccount, deleteThread, getInbox, getMe, getThread, markShared, ownerPushOff, ownerPushOn, pinThread, replyAsOwner, reportThread,
  signOut, updateMe, type InboxThread, type Invites, type Message, type OwnerThread, type Visits,
} from "@/lib/sayitApi";
import { getSayItSession, type SayItProfile, type SayItSession } from "@/lib/session";
import { PROMPTS } from "@/lib/prompts";
import { usePoll } from "@/lib/usePoll";
import { sayItLink, whatsappLinkFor } from "@/lib/card";
import { BlurFade } from "@/components/ui/blur-fade";
import { Chat } from "./Chat";
import { PlusUpsell } from "./Upgrade";
import { CardPanel } from "./CardPanel";
import { SayItSignIn } from "./SayItSignIn";
import { NotifyButton } from "./NotifyButton";
import { currentEndpoint, pushBlocker, pushFlag, setPushFlag } from "@/lib/push";
import { showUnread } from "@/lib/badge";
import { ThemeChoicePicker } from "./ThemeToggle";

const ago = (iso: string) => {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

export function InboxApp() {
  const [session, setSession] = useState<SayItSession | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setSession(getSayItSession()); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage after hydration
    setChecked(true);
  }, []);

  if (!checked) return <p className="py-20 text-center text-ink-soft">Loading…</p>;

  if (!session) {
    return (
      <BlurFade blur="0px">
        <div className="space-y-5 rounded-[2rem] bg-surface p-7 text-center shadow-xl ring-1 ring-primary-100">
          <p className="text-5xl" aria-hidden>
            💌
          </p>
          <div>
            <h1 className="text-2xl font-black text-ink">Get your Say It link</h1>
            <p className="mt-2 text-ink-soft">Friends send you kind, anonymous messages. You read them, reply, and share your favourites to WhatsApp Status.</p>
          </div>
          <SayItSignIn onSignedIn={setSession} />
        </div>
      </BlurFade>
    );
  }

  return (
    <SignedIn
      session={session}
      onSignOut={async () => {
        // This device stops getting this account's notifications.
        if (pushFlag("owner")) {
          const endpoint = await currentEndpoint().catch(() => null);
          if (endpoint) await ownerPushOff(endpoint).catch(() => undefined);
          setPushFlag("owner", false);
        }
        signOut();
        showUnread(0);
        setSession(null);
      }}
    />
  );
}

function SignedIn({ session, onSignOut }: { session: SayItSession; onSignOut: () => void }) {
  const [profile, setProfile] = useState<SayItProfile>(session.profile);
  const [invites, setInvites] = useState<Invites | null>(null);
  const [visits, setVisits] = useState<Visits | null>(null);
  const [threads, setThreads] = useState<InboxThread[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [settings, setSettings] = useState(false);
  const [copied, setCopied] = useState(false);
  // Offer notifications in the inbox until they're on (or this device can't).
  const [askPush, setAskPush] = useState(false);
  useEffect(() => {
    const b = pushBlocker();
    setAskPush(b !== "unsupported" && b !== "denied" && !pushFlag("owner")); // eslint-disable-line react-hooks/set-state-in-effect -- browser-only
  }, []);

  const load = useCallback(async () => {
    try {
      const [me, box] = await Promise.all([getMe(), getInbox()]);
      setProfile(me);
      setInvites(me.invites ?? null);
      setVisits(me.visits ?? null);
      showUnread(me.unread);
      setThreads(box.threads);
      setError(null);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onSignOut();
      else setError(e instanceof Error ? e.message : "Couldn't load your messages.");
    }
  }, [onSignOut]);

  useEffect(() => {
    void load(); // eslint-disable-line react-hooks/set-state-in-effect -- first load
  }, [load]);
  usePoll(load, 10_000, !openId);

  // A message notification opens /inbox?t=<id>: go straight to that chat.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("t");
    if (id && /^[a-f0-9]{24}$/i.test(id)) {
      setOpenId(id); // eslint-disable-line react-hooks/set-state-in-effect -- read the address once
      window.history.replaceState(null, "", "/inbox");
    }
  }, []);

  const link = sayItLink(profile.handle);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      markShared("copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy your link", link);
    }
  };

  if (openId) {
    return (
      <ThreadView
        id={openId}
        handle={profile.handle}
        plus={Boolean(profile.plus?.active)}
        canBuy={profile.plus?.canBuy ?? false}
        onBack={() => {
          setOpenId(null);
          void load();
        }}
      />
    );
  }

  return (
    <div className="space-y-5">
      <BlurFade blur="0px">
        <section className="space-y-4 rounded-[2rem] bg-gradient-to-br from-secondary-600 to-primary-700 p-6 text-white shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-widest text-white/70 uppercase">Your Say It link</p>
              <h1 className="mt-1 text-2xl font-black">Hi {profile.displayName} 👋</h1>
              {profile.plus?.active && profile.plus.until && (
                <p className="mt-2 w-fit rounded-full bg-accent px-3 py-1 text-xs font-black text-primary-950">
                  ✨ Plus until {new Date(profile.plus.until).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                </p>
              )}
            </div>
            <button type="button" onClick={() => setSettings((s) => !s)} className="rounded-full bg-white/15 px-3 py-2 text-sm font-bold" aria-expanded={settings}>
              ⚙️ Settings
            </button>
          </div>
          <p className="rounded-2xl bg-white/15 px-4 py-3 font-bold break-all">{link.replace(/^https?:\/\//, "")}</p>
          {profile.paused && <p className="rounded-2xl bg-accent px-4 py-2 text-sm font-bold text-primary-950">Paused: nobody can send you messages until you turn this back on.</p>}
          <div className="grid grid-cols-2 gap-2">
            <a
              href={whatsappLinkFor(profile.handle)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => markShared("whatsapp")}
              className="rounded-full bg-[#25D366] px-4 py-3 text-center text-sm font-extrabold text-white"
            >
              Share on WhatsApp
            </a>
            <button type="button" onClick={copy} className="rounded-full bg-surface px-4 py-3 text-sm font-extrabold text-secondary-600">
              {copied ? "Copied ✓" : "Copy link"}
            </button>
          </div>
        </section>
      </BlurFade>

      {settings && <Settings profile={profile} onSaved={setProfile} onSignOut={onSignOut} />}

      {!profile.plus?.active && profile.plus?.canBuy && (
        <Link
          href="/plus"
          className="flex items-center gap-3 rounded-3xl bg-surface p-4 shadow-sm ring-1 ring-accent/60 transition hover:ring-accent"
        >
          <span className="text-2xl" aria-hidden>
            ✨
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-black text-ink">Say It Plus</span>
            <span className="block text-sm text-ink-soft">Unlimited replies, link visits, approximate area, card themes</span>
          </span>
          <span className="font-black text-secondary-600">→</span>
        </Link>
      )}

      {profile.plus?.active && visits ? (
        <section className="flex items-center gap-3 rounded-3xl bg-surface p-4 shadow-sm ring-1 ring-primary-100" aria-label="Link visits">
          <span className="text-2xl" aria-hidden>
            👀
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-black text-ink">
              {visits.week === 1 ? "1 visit" : `${visits.week.toLocaleString()} visits`} to your link this week
            </span>
            <span className="block text-sm text-ink-soft">{visits.month.toLocaleString()} in the last 30 days. Share it again to get more.</span>
          </span>
        </section>
      ) : (
        !profile.plus?.active &&
        profile.plus?.canBuy && (
          <Link href="/plus" className="flex items-center gap-3 rounded-3xl bg-surface p-4 shadow-sm ring-1 ring-primary-100">
            <span className="text-2xl" aria-hidden>
              👀
            </span>
            <span className="min-w-0 flex-1 text-sm text-ink-soft">
              <span className="font-black text-ink">How many people open your link?</span> See it with Plus.
            </span>
            <span className="font-black text-secondary-600">→</span>
          </Link>
        )
      )}

      {askPush && !settings && (
        <section className="space-y-2 rounded-3xl bg-surface p-4 shadow-sm ring-1 ring-primary-100" aria-label="Notifications">
          <NotifyButton id="owner" label="🔔 Notify me when messages arrive" on={ownerPushOn} off={ownerPushOff} />
          <p className="text-xs text-ink-soft">We never show the message or who sent it in the notification.</p>
        </section>
      )}

      {invites && !invites.rewarded && profile.plus?.canBuy && (
        <section className="rounded-3xl bg-surface p-4 shadow-sm ring-1 ring-primary-100" aria-label="Invite friends">
          <p className="font-black text-ink">
            🎁 Invite {invites.needed} friends, get {invites.rewardDays} days of Plus free
          </p>
          <p className="mt-1 text-sm text-ink-soft">When friends tap “Get your own link” on your page and sign up, they count.</p>
          <div className="mt-3 flex items-center gap-3">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-primary-100" role="progressbar" aria-valuemin={0} aria-valuemax={invites.needed} aria-valuenow={Math.min(invites.joined, invites.needed)}>
              <div className="h-full rounded-full bg-secondary-600 transition-all" style={{ width: `${(Math.min(invites.joined, invites.needed) / invites.needed) * 100}%` }} />
            </div>
            <span className="text-sm font-black text-ink">
              {Math.min(invites.joined, invites.needed)} of {invites.needed}
            </span>
          </div>
        </section>
      )}

      <section aria-labelledby="inbox-title" className="space-y-3">
        <h2 id="inbox-title" className="px-1 text-lg font-black text-ink">
          Messages
        </h2>
        {error && (
          <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        {threads === null ? (
          <p className="py-8 text-center text-ink-soft">Loading your messages…</p>
        ) : threads.length === 0 ? (
          <div className="rounded-[2rem] bg-surface p-8 text-center ring-1 ring-primary-100">
            <p className="text-4xl" aria-hidden>
              📭
            </p>
            <p className="mt-2 font-bold text-ink">No messages yet</p>
            <p className="mt-1 text-sm text-ink-soft">Share your link on WhatsApp Status and kind words will start arriving.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {threads.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(t.id)}
                  className="flex w-full items-center gap-3 rounded-3xl bg-surface p-4 text-left shadow-sm ring-1 ring-primary-100 transition hover:ring-secondary-500/40"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary-500/15 text-2xl" aria-hidden>
                    {t.unread ? "💌" : "✉️"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      {t.pinned && <span aria-label="Pinned">📌</span>}
                      {t.prompt && <span className="truncate text-xs font-bold text-secondary-600">{t.prompt}</span>}
                    </span>
                    <span className={`block truncate ${t.unread ? "font-black text-ink" : "text-ink-soft"}`}>
                      {t.lastFrom === "owner" ? "You: " : ""}
                      {t.lastText}
                    </span>
                    {t.area && <span className="mt-0.5 block truncate text-xs font-bold text-primary-700">≈ {t.area}</span>}
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-xs text-ink-soft">{ago(t.lastMessageAt)}</span>
                    {t.unread > 0 && (
                      <span className="rounded-full bg-secondary-600 px-2 py-0.5 text-xs font-black text-white" aria-label={`${t.unread} unread`}>
                        {t.unread}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function ThreadView({ id, handle, plus, canBuy, onBack }: { id: string; handle: string; plus: boolean; canBuy: boolean; onBack: () => void }) {
  const [thread, setThread] = useState<OwnerThread | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [card, setCard] = useState<Message | null>(null);
  const [confirm, setConfirm] = useState<"delete" | "block" | "report" | null>(null);
  const [reason, setReason] = useState("");

  const load = useCallback(async () => {
    try {
      setThread(await getThread(id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't open this conversation.");
    }
  }, [id]);
  useEffect(() => {
    void load(); // eslint-disable-line react-hooks/set-state-in-effect -- first load
  }, [load]);
  usePoll(load, 10_000);

  const act = async () => {
    try {
      if (confirm === "delete") await deleteThread(id);
      if (confirm === "block") await blockThread(id);
      if (confirm === "report") await reportThread(id, reason.trim() || undefined);
      onBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  };

  // The owner's first reply after the chosen message, offered on the card.
  const replyFor = (m: Message) => {
    if (!thread) return undefined;
    const i = thread.messages.findIndex((x) => x.id === m.id);
    return thread.messages.slice(i + 1).find((x) => x.from === "owner")?.text;
  };
  const firstFromSender = thread?.messages.find((m) => m.from === "sender");

  const togglePin = async () => {
    if (!thread) return;
    try {
      const r = await pinThread(id, !thread.pinned);
      setThread({ ...thread, pinned: r.pinned });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't pin this.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onBack} className="rounded-full bg-surface px-4 py-2 text-sm font-bold text-ink shadow-sm ring-1 ring-primary-100">
          ← Inbox
        </button>
        {firstFromSender && (
          <button type="button" onClick={() => setCard(firstFromSender)} className="rounded-full bg-secondary-600 px-4 py-2 text-sm font-extrabold text-white">
            Share as card 📲
          </button>
        )}
      </div>

      {thread?.prompt && <p className="text-center text-sm font-bold text-secondary-600">“{thread.prompt}”</p>}
      {thread && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
          {thread.area ? (
            <span className="rounded-full bg-primary-100 px-3 py-1.5 text-primary-700" title="Estimated from their internet connection. Can be wrong.">
              📍 ≈ {thread.area}
            </span>
          ) : (
            !plus &&
            canBuy && (
              <Link href="/plus" className="rounded-full bg-primary-50 px-3 py-1.5 text-ink-soft">
                📍 See the approximate area with Plus
              </Link>
            )
          )}
          {plus && (
            <button type="button" onClick={togglePin} className="rounded-full bg-primary-50 px-3 py-1.5 text-ink" aria-pressed={Boolean(thread.pinned)}>
              {thread.pinned ? "📌 Pinned" : "📌 Pin"}
            </button>
          )}
        </div>
      )}
      {error && (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      {thread ? (
        <Chat
          messages={thread.messages}
          me="owner"
          placeholder="Reply to them…"
          disabled={thread.blocked ? "You blocked this person." : null}
          onSend={async (text) => {
            await replyAsOwner(id, text);
            await load();
          }}
          onPick={setCard}
          quota={thread.limit && !thread.limit.unlimited ? { used: thread.limit.owner, max: thread.limit.max } : null}
          onLimit={() => void load()}
          locked={thread.limit && <PlusUpsell max={thread.limit.max} canBuy={canBuy} />}
        />
      ) : (
        !error && <p className="py-8 text-center text-ink-soft">Opening…</p>
      )}

      <div className="flex flex-wrap justify-center gap-2 pt-2 text-sm">
        <button type="button" onClick={() => setConfirm("delete")} className="rounded-full px-3 py-2 font-bold text-ink-soft hover:bg-primary-50">
          🗑️ Delete
        </button>
        <button type="button" onClick={() => setConfirm("block")} className="rounded-full px-3 py-2 font-bold text-ink-soft hover:bg-primary-50">
          🚫 Block sender
        </button>
        <button type="button" onClick={() => setConfirm("report")} className="rounded-full px-3 py-2 font-bold text-red-600 hover:bg-red-50">
          ⚠️ Report
        </button>
      </div>

      {confirm && (
        <div className="space-y-3 rounded-3xl bg-surface p-5 shadow-lg ring-1 ring-primary-100" role="alertdialog" aria-label="Confirm">
          <p className="font-bold text-ink">
            {confirm === "delete" && "Delete this conversation? You won't see it again."}
            {confirm === "block" && "Block this sender? They won't be able to message you again, and this conversation is removed."}
            {confirm === "report" && "Report this to CareConnect? We'll review it, and the sender is blocked from messaging you."}
          </p>
          {confirm === "report" && (
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value.slice(0, 300))}
              rows={2}
              placeholder="What's wrong? (optional)"
              className="w-full resize-none rounded-2xl border border-primary-200 px-4 py-3 text-base outline-none focus:border-secondary-500"
            />
          )}
          <div className="flex gap-2">
            <button type="button" onClick={() => setConfirm(null)} className="flex-1 rounded-full bg-primary-50 px-4 py-3 font-bold text-ink">
              Cancel
            </button>
            <button type="button" onClick={act} className="flex-1 rounded-full bg-red-600 px-4 py-3 font-extrabold text-white">
              {confirm === "delete" ? "Delete" : confirm === "block" ? "Block" : "Report"}
            </button>
          </div>
        </div>
      )}

      {card && thread && (
        <CardPanel message={card.text} reply={replyFor(card)} prompt={thread.prompt} handle={handle} plus={plus} onClose={() => setCard(null)} />
      )}
    </div>
  );
}

function Settings({ profile, onSaved, onSignOut }: { profile: SayItProfile; onSaved: (p: SayItProfile) => void; onSignOut: () => void }) {
  const [handle, setHandle] = useState(profile.handle);
  const [prompt, setPrompt] = useState(profile.prompt);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = async (patch: Parameters<typeof updateMe>[0]) => {
    setBusy(true);
    setMsg(null);
    try {
      onSaved(await updateMe(patch));
      setMsg({ ok: true, text: "Saved ✓" });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Couldn't save." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-4 rounded-[2rem] bg-surface p-6 shadow-lg ring-1 ring-primary-100" aria-label="Settings">
      <label className="block">
        <span className="mb-1 block text-xs font-bold tracking-wider text-ink-soft uppercase">Your link</span>
        <div className="flex gap-2">
          <span className="flex items-center rounded-2xl bg-primary-50 px-3 text-sm text-ink-soft">/</span>
          <input
            value={handle}
            onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20))}
            className="min-w-0 flex-1 rounded-2xl border border-primary-200 px-3 py-2.5 text-base outline-none focus:border-secondary-500"
            aria-label="Link name"
          />
          <button
            type="button"
            disabled={busy || handle === profile.handle || handle.length < 3}
            onClick={() => save({ handle })}
            className="rounded-2xl bg-secondary-600 px-4 font-bold text-white disabled:opacity-40"
          >
            Save
          </button>
        </div>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-bold tracking-wider text-ink-soft uppercase">What friends see first</span>
        <select
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            void save({ prompt: e.target.value });
          }}
          className="w-full rounded-2xl border border-primary-200 bg-surface px-3 py-3 text-base outline-none focus:border-secondary-500"
        >
          {[...new Set([profile.prompt, ...PROMPTS])].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>
      <Toggle label="Receive new messages" checked={!profile.paused} onChange={(v) => save({ paused: !v })} />
      <Toggle label="Email me when messages arrive" checked={profile.emailAlerts} onChange={(v) => save({ emailAlerts: v })} />
      <Toggle
        label="Reminders to share my link and renew Plus"
        checked={profile.reminders !== false}
        onChange={(v) => save({ reminders: v })}
      />
      <NotifyButton id="owner" label="Notify me on this device" on={ownerPushOn} off={ownerPushOff} />
      <ThemeChoicePicker />
      {msg && (
        <p className={`text-sm ${msg.ok ? "text-primary-700" : "text-red-600"}`} role="status">
          {msg.text}
        </p>
      )}
      <div className="flex items-center justify-between border-t border-primary-100 pt-4 text-sm">
        <Link href="/" className="font-bold text-secondary-600">
          About Say It
        </Link>
        <button type="button" onClick={onSignOut} className="font-bold text-ink-soft">
          Sign out
        </button>
      </div>
      <DeleteAccount onDeleted={onSignOut} />
    </section>
  );
}

/** Deletes the Say It account after they type DELETE. */
function DeleteAccount({ onDeleted }: { onDeleted: () => void }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="w-full text-center text-sm font-bold text-red-600">
        Delete my Say It account
      </button>
    );
  }

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      // Stop this device's notifications first, while still signed in.
      if (pushFlag("owner")) {
        const endpoint = await currentEndpoint().catch(() => null);
        if (endpoint) await ownerPushOff(endpoint).catch(() => undefined);
        setPushFlag("owner", false);
      }
      await deleteAccount();
      onDeleted();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't delete your account. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3 rounded-3xl bg-red-50 p-4" role="alertdialog" aria-labelledby="delete-title">
      <p id="delete-title" className="font-black text-red-700">
        Delete your Say It account?
      </p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-red-700">
        <li>Your link stops working and someone else can take it.</li>
        <li>All your messages and conversations are deleted. This can&apos;t be undone.</li>
        <li>Plus time you have left is lost.</li>
        <li>Conversations you reported stay with our safety team until they&apos;re reviewed. Payment records keep only the amount and date.</li>
        <li>Your CareConnect sign-in and health-tips emails are separate: unsubscribe from any email to stop those.</li>
      </ul>
      <label className="block">
        <span className="mb-1 block text-sm font-bold text-red-700">Type DELETE to confirm</span>
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoCapitalize="characters"
          autoComplete="off"
          className="w-full rounded-2xl border border-red-200 bg-surface px-3 py-2.5 text-base text-ink outline-none focus:border-red-500"
        />
      </label>
      {error && (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setTyped("");
          }}
          className="flex-1 rounded-full bg-surface px-4 py-3 font-bold text-ink"
        >
          Keep my account
        </button>
        <button
          type="button"
          disabled={busy || typed.trim().toUpperCase() !== "DELETE"}
          onClick={remove}
          className="flex-1 rounded-full bg-red-600 px-4 py-3 font-extrabold text-white disabled:opacity-40"
        >
          {busy ? "Deleting…" : "Delete forever"}
        </button>
      </div>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span className="font-bold text-ink">{label}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="relative h-7 w-12 rounded-full bg-primary-100 transition peer-checked:bg-secondary-600 peer-focus-visible:ring-4 peer-focus-visible:ring-secondary-500/30 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
    </label>
  );
}

