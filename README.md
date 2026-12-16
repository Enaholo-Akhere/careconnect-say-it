# CareConnect – Say It

Kind, anonymous messages. Anyone can send one to a friend's link without an account;
to get your own link and inbox you sign in with Google (15+). Two-way anonymous replies,
email alerts, and a 1080×1920 card for WhatsApp Status with a health tip and a link to CareConnect.

Next.js 16 (App Router) + TypeScript + Tailwind v4 + Magic UI. The API is the CareConnect
backend (`Backend/src/sayit`), reached through this site's own `/api/v1` (see `next.config.ts`).

## Pages

| Path | What |
| --- | --- |
| `/` | Landing page (the only page for search engines) |
| `/inbox` | Sign in, messages, replies, cards, settings |
| `/[handle]` | Someone's send page |
| `/t/[key]` | A sender's private view of their conversation |

## Run

```bash
cp .env.example .env.local   # then fill it in
npm install
npm run dev                  # http://localhost:5175
```

Checks: `npm run type-check`, `npm run lint`, `npm run build`.
