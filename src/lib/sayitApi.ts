import { ApiError, post, request } from "@/lib/api";
import { getSayItSession, setSayItSession, type SayItProfile, type SayItSession } from "./session";

export type Message = { id: string; from: "sender" | "owner"; text: string; at: string };
export type PublicProfile = { handle: string; displayName: string; prompt: string; paused: boolean; prompts: string[]; areaNotice?: string };
/** Messages written by each side; free chats allow `max` each unless `unlimited`. */
export type Limit = { unlimited: boolean; max: number; sender: number; owner: number };
export type InboxThread = {
  id: string;
  prompt?: string;
  lastText?: string;
  lastFrom?: "sender" | "owner";
  lastMessageAt: string;
  unread: number;
  pinned?: boolean;
  /** "Lagos, Nigeria": Plus only. */
  area?: string | null;
};
export type Inbox = { threads: InboxThread[]; total: number; page: number; pages: number };
export type SenderThread = {
  /** The conversation's id: lets a notification find this chat's key on the device. */
  id?: string;
  to: string;
  handle?: string;
  prompt?: string;
  open: boolean;
  messages: Message[];
  limit?: Limit | null;
  unlockPrice?: number;
};
export type OwnerThread = { id: string; prompt?: string; blocked: boolean; pinned?: boolean; area?: string | null; limit?: Limit; messages: Message[] };
export type Invites = { joined: number; needed: number; rewardDays: number; rewarded: boolean };
/** Times their link was opened: Plus only (null otherwise). */
export type Visits = { week: number; month: number };
export type Me = SayItProfile & { unread: number; invites?: Invites; visits?: Visits | null };
export type Product = { id: "plus7" | "plus30" | "unlock"; label: string; amount: number; days: number };
export type Prices = { currency: string; products: Product[]; freeMessagesPerSide: number; adultAge: number };
export type PaymentResult = { product: Product["id"]; status: "paid" | "pending" | "failed"; thread: string | null };

/** "₦1,500" */
export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

type SignInResponse = { token: string; data: { name: string; email: string }; profile: SayItProfile };

/** Signs in with Google. A first sign-in answers 428 until a birth year is sent. */
export const signInWithGoogle = async (credential: string, birthYear?: number, ref?: string): Promise<SayItSession> => {
  const r = await post<SignInResponse>("/sayit/auth/google", { credential, birthYear, ref });
  const session = { token: r.token, name: r.data.name, email: r.data.email, profile: r.profile };
  setSayItSession(session);
  return session;
};

export const signOut = () => setSayItSession(null);

/** Runs a signed-in call, refreshing an expired access token once. */
const authed = async <T,>(call: (token: string) => Promise<T>): Promise<T> => {
  const session = getSayItSession();
  if (!session) throw new ApiError("Please sign in first.", 401);
  try {
    return await call(session.token);
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 401) throw e;
    let token: string;
    try {
      ({ token } = await post<{ token: string }>("/auth/refresh-token"));
    } catch {
      setSayItSession(null);
      throw new ApiError("Your session has ended. Please sign in again.", 401);
    }
    setSayItSession({ ...session, token });
    return call(token);
  }
};

const send = <T,>(method: string, path: string, data?: unknown) =>
  authed((token) =>
    request<{ data: T }>(path, { method, body: data === undefined ? undefined : JSON.stringify(data) }, token).then((r) => r.data),
  );

export const getMe = async () => {
  const me = await send<Me>("GET", "/sayit/me");
  const s = getSayItSession();
  if (s) setSayItSession({ ...s, profile: { ...s.profile, ...me } });
  return me;
};
export const updateMe = async (patch: Partial<Pick<SayItProfile, "handle" | "prompt" | "paused" | "emailAlerts" | "reminders" | "displayName">>) => {
  const profile = await send<SayItProfile>("PATCH", "/sayit/me", patch);
  const s = getSayItSession();
  if (s) setSayItSession({ ...s, profile });
  return profile;
};

/** Deletes their Say It account for good, then forgets the session here. */
export const deleteAccount = async () => {
  await send<{ deleted: boolean }>("DELETE", "/sayit/me", { confirm: "DELETE" });
  setSayItSession(null);
};
/** They shared their link: counted for growth, and it pauses "share your link" reminders. Never blocks the share. */
export const markShared = (via: "whatsapp" | "copy" | "card") => {
  if (getSayItSession()) void send("POST", "/sayit/me/shared", { via }).catch(() => undefined);
};

export const getInbox = (page = 1) => send<Inbox>("GET", `/sayit/inbox?page=${page}`);
export const getThread = (id: string) => send<OwnerThread>("GET", `/sayit/inbox/${id}`);
export const replyAsOwner = (id: string, text: string) => send<Message>("POST", `/sayit/inbox/${id}/reply`, { text });
export const deleteThread = (id: string) => send<void>("DELETE", `/sayit/inbox/${id}`);
export const blockThread = (id: string) => send<void>("POST", `/sayit/inbox/${id}/block`);
export const reportThread = (id: string, reason?: string) => send<void>("POST", `/sayit/inbox/${id}/report`, { reason });
export const pinThread = (id: string, pinned: boolean) => send<{ pinned: boolean }>("POST", `/sayit/inbox/${id}/pin`, { pinned });

// Notifications on this device: the owner's new messages, or replies in one conversation.
export const ownerPushOn = (sub: PushSubscriptionJSON) => send<{ on: boolean }>("POST", "/sayit/push", sub);
export const ownerPushOff = (endpoint: string) => send<{ on: boolean }>("POST", "/sayit/push/off", { endpoint });
export const senderPushOn = (key: string, sub: PushSubscriptionJSON) => post(`/sayit/t/${encodeURIComponent(key)}/push`, sub);
export const senderPushOff = (key: string, endpoint: string) => post(`/sayit/t/${encodeURIComponent(key)}/push/off`, { endpoint });

// Say It Plus and chat unlocks: each returns Flutterwave's checkout link.
export const getPrices = () => request<{ data: Prices }>("/sayit/plus/prices").then((r) => r.data);
export const startPlusCheckout = (plan: "plus7" | "plus30") => send<{ link: string; txRef: string }>("POST", "/sayit/plus/checkout", { plan });
export const startUnlockCheckout = (key: string, email: string) =>
  post<{ data: { link: string; txRef: string } }>(`/sayit/t/${encodeURIComponent(key)}/unlock`, { email }).then((r) => r.data);
export const verifyPayment = (transactionId: string, txRef: string) =>
  request<{ data: PaymentResult }>(
    `/sayit/pay/verify?transaction_id=${encodeURIComponent(transactionId)}&tx_ref=${encodeURIComponent(txRef)}`,
  ).then((r) => r.data);

// Anonymous senders
export const getPublicProfile = (handle: string) =>
  request<{ data: PublicProfile }>(`/sayit/u/${encodeURIComponent(handle)}`).then((r) => r.data);
export const sendAnonymous = (handle: string, text: string, prompt?: string) =>
  post<{ data: { key: string; to: string } }>(`/sayit/u/${encodeURIComponent(handle)}/messages`, { text, prompt }).then((r) => r.data);
export const getSenderThread = (key: string) =>
  request<{ data: SenderThread }>(`/sayit/t/${encodeURIComponent(key)}`).then((r) => r.data);
export const replyAsSender = (key: string, text: string) =>
  post<{ data: Message }>(`/sayit/t/${encodeURIComponent(key)}/replies`, { text }).then((r) => r.data);
