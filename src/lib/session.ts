/**
 * What Say It keeps in this browser: the recipient's session (Google sign-in),
 * and, for senders, the secret keys of conversations they started. Senders have
 * no account: lose the key and the conversation is gone for them.
 */
export type SayItProfile = {
  handle: string;
  displayName: string;
  prompt: string;
  paused: boolean;
  emailAlerts: boolean;
  /** Reminders to share the link and before Plus ends. */
  reminders?: boolean;
  link: string;
  /** Say It Plus: active until `until`; `canBuy` is false under 18. */
  plus?: { active: boolean; until: string | null; canBuy: boolean };
};
export type SayItSession = { token: string; name: string; email: string; profile: SayItProfile };
export type SentThread = { key: string; to: string; handle: string; preview: string; at: number; id?: string };

const KEYS = { session: "sayit:session", sent: "sayit:sent", ref: "sayit:ref", pending: "sayit:pending" } as const;

const read = <T,>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or storage full: works for this visit only.
  }
};

export const getSayItSession = () => read<SayItSession>(KEYS.session);
export const setSayItSession = (s: SayItSession | null) => write(KEYS.session, s);

export const getSent = () => read<SentThread[]>(KEYS.sent) ?? [];
export const rememberSent = (t: SentThread) => write(KEYS.sent, [t, ...getSent().filter((x) => x.key !== t.key)].slice(0, 50));
export const forgetSent = (key: string) => write(KEYS.sent, getSent().filter((x) => x.key !== key));
/** Notes a conversation's id next to its key, so a reply notification can open it. */
export const noteSentId = (key: string, id: string) => {
  const sent = getSent();
  const t = sent.find((x) => x.key === key);
  if (t && t.id !== id) write(KEYS.sent, sent.map((x) => (x.key === key ? { ...x, id } : x)));
};
export const sentKeyFor = (id: string) => getSent().find((x) => x.id === id)?.key ?? null;

/** The friend whose send page they came from: credited if they make their own link. */
export const getRef = () => read<string>(KEYS.ref);
export const setRef = (handle: string | null) => write(KEYS.ref, handle);

/** A sender's unlock in progress: where to go back after paying (the key never goes to the payment site). */
export const getPendingUnlock = () => read<{ key: string; txRef: string }>(KEYS.pending);
export const setPendingUnlock = (p: { key: string; txRef: string } | null) => write(KEYS.pending, p);
