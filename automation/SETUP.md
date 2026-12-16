# Chatwoot, n8n and WhatsApp (WAHA) — setup guide

How the pieces connect:

```
 Student ──► Ustad AI app (Express) ──events──► n8n "App events" ──► WAHA ──► WhatsApp
                 ▲                                   └──► Chatwoot "Sign-up help" inbox
                 │ /api/bot/whatsapp
 WhatsApp ──► WAHA ──webhook──► n8n "WhatsApp bot" ──► reply via WAHA
                 └── WAHA Chatwoot app ──► Chatwoot "WhatsApp" inbox (your team sees every chat)
 n8n "Reminders" (19:00 daily, Sunday 10:00) ──► app /api/admin/whatsapp/reminders ──► WAHA
 n8n "Daily quiz" (16:00 daily) ──► app /api/admin/whatsapp/quiz ──► WAHA   (answers 1/2/3 come back through the bot)
 Website ──► Chatwoot live-chat widget on sign-up, login and profile pages
```

The app writes every WhatsApp message in the student's language (English, Urdu or Arabic); n8n only delivers it.
If n8n is down, the app keeps working — events are simply logged (see `GET /api/admin/events`).

---

## Option A — everything on your laptop with Docker (free; good for the project demo)

You need Docker Desktop. All commands run in the project root (where `docker-compose.yml` is).

1. **Secrets.** `cp .env.docker.example .env`, then fill in every empty secret. Generate each with `openssl rand -hex 32`
   (use `openssl rand -hex 64` for `SECRET_KEY_BASE`).
2. **Chatwoot database (first time only).** `docker compose run --rm chatwoot-prepare`
3. **Start everything.** `docker compose up -d` — first start downloads several images, give it a few minutes.
   - App → http://localhost:4000 · Chatwoot → http://localhost:3000 · n8n → http://localhost:5678 · WAHA → http://localhost:3001/dashboard
   - The `n8n-import` container imports and publishes the four workflows from `automation/n8n/` automatically.

### Chatwoot (http://localhost:3000)
4. Create your admin account on the first screen.
5. **Website inbox (live chat on the sign-up page):** Settings → Inboxes → Add inbox → Website.
   Website URL `http://localhost:4000`. On its Configuration tab copy the **website token** → `CHATWOOT_WEBSITE_TOKEN` in `.env`,
   and (optional, recommended) the **identity validation (HMAC) token** → `CHATWOOT_HMAC_TOKEN`.
6. **"Sign-up help" inbox (messages from the help form):** Add inbox → API, name it *Sign-up help*, leave the webhook empty.
   Copy its **Inbox identifier** → `CHATWOOT_SIGNUP_INBOX_IDENTIFIER`.
7. **"WhatsApp" inbox (for WAHA):** Add inbox → API, name it *WhatsApp*. You'll paste WAHA's webhook URL into it in step 10.
8. Profile settings → copy your **Access Token** (WAHA needs it in step 10).
9. Apply the new values: `docker compose up -d` (recreates the app and n8n with the new `.env`).

### WAHA — connect your WhatsApp number (http://localhost:3001/dashboard, user `admin`)
> Use a separate number for the school/bot, not your personal one. WAHA connects through WhatsApp Web, which is not
> WhatsApp's official Business API — keep message volume modest (the reminder workflow sends one message every 3 s).

10. **Apps → Add app → Chatwoot.** Copy the **Webhook URL** WAHA shows and paste it into the Chatwoot *WhatsApp* inbox
    (Settings → Inboxes → WhatsApp → Configuration → Webhook URL). Fill WAHA's form: Chatwoot URL `http://chatwoot:3000`,
    account ID (the number in your Chatwoot URL, usually `1`), your access token, and the *WhatsApp* inbox's ID and identifier. Save.
11. **Sessions → start `default` → scan the QR code** with WhatsApp on the phone (Linked devices).
    Incoming messages now go to n8n's bot workflow (`WHATSAPP_HOOK_URL` in the compose file) *and* into Chatwoot.
12. Put the bot's number in `.env` as `WHATSAPP_NUMBER` (e.g. `923001234567`) so the "WhatsApp us" button appears, then `docker compose up -d`.

### n8n (http://localhost:5678)
13. Create the owner account. You'll see four published workflows:
    - **App events** — welcome / milestone / help-acknowledgement messages, and Chatwoot conversations for sign-up help.
    - **WhatsApp reminders** — daily 19:00 streak reminders and Sunday 10:00 weekly reports (Asia/Karachi). Use
      *Test: send weekly report now* to try it without waiting.
    - **WhatsApp bot** — answers `quiz`, `word`, `progress`, `lesson`, `help`, `stop`/`start` (also کوئز، لفظ، ترقی، سبق، مدد، بند and Arabic اختبار، كلمة، تقدم، درس، مساعدة، توقف), grades quiz replies `1`/`2`/`3` (also ١٢٣ / ۱۲۳), and answers free questions with Gemini.
    - **WhatsApp daily quiz** — 16:00 every day: one question per opted-in student from the topics they've mastered. Use
      *Test: send today's quiz now* to try it.
14. Try it: sign up in the app with your WhatsApp number and tick the WhatsApp box → you get the welcome message.
    Send `ترقی` to the bot number → you get your progress. Use *Trouble signing up? → Send us a message* → a conversation
    appears in Chatwoot's *Sign-up help* inbox.

**Testing without a phone:** `node backend/test/mock-whatsapp-chatwoot.mjs` starts a stand-in for WAHA and Chatwoot on
port 3999 that records every message (`GET http://localhost:3999/_calls`). Point `WAHA_URL` and `CHATWOOT_URL` in n8n at it.

---

## Option B — free and always on: Oracle Cloud ARM VM (recommended)

Everything in this guide (n8n, WAHA, Chatwoot) on one Always Free Oracle VM, with free HTTPS, set up by one script:
see **[deploy/oracle/README.md](../deploy/oracle/README.md)**. The Chatwoot, WAHA and n8n steps above are the same — just use the
`https://chat.…`, `https://waha.…` and `https://n8n.…` addresses the script prints.

## Option C — online with Railway (always on, paid)

Railway's Hobby plan is $5/month and includes $5 of usage; you pay for usage above that. Chatwoot is the heavy part
(its web service alone wants roughly 0.7–1 GB of memory), so expect the whole set to cost more than the included $5 —
check *Usage* after the first week. Railway's free plan puts services to sleep, which doesn't suit WhatsApp.
A small VPS running **Option A's compose file** is the other common choice.

Keep the student-facing app where it is (Vercel + Render + MongoDB Atlas, see the main README). On Railway, in one project:

1. **Chatwoot:** deploy a Chatwoot template from railway.com/deploy (search "Chatwoot"; pick one that includes the Sidekiq
   worker and pgvector Postgres). Set `FRONTEND_URL` to its public domain. Then do steps 4–8 above, with Website URL = your Vercel URL.
2. **n8n:** deploy the n8n template. Add variables: `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`, `GENERIC_TIMEZONE=Asia/Karachi`,
   `USTAD_N8N_SECRET`, `USTAD_API_URL` (your Render URL), `USTAD_ADMIN_KEY`, `USTAD_BOT_KEY`, `WAHA_URL`, `WAHA_API_KEY`,
   `WAHA_SESSION=default`, `CHATWOOT_URL`, `CHATWOOT_INBOX_IDENTIFIER`. Import the four files from `automation/n8n/`
   (Workflows → Import from file) and publish each one.
3. **WAHA:** deploy the WAHA template (search "WAHA"). Add `WAHA_API_KEY`, `WAHA_API_KEY_PLAIN` (same value),
   `WAHA_APPS_ENABLED=True`, `WAHA_APPS_ON=chatwoot`, `REDIS_URL` (add a Redis service), `WHATSAPP_DEFAULT_ENGINE=GOWS`,
   `WHATSAPP_HOOK_URL=https://<your n8n>/webhook/waha`, `WHATSAPP_HOOK_EVENTS=message`, and a volume on `/app/.sessions`
   so the login survives redeploys. Then steps 10–11 above, with Chatwoot URL = Chatwoot's public domain.
4. **Render (the app):** add `N8N_WEBHOOK_URL=https://<your n8n>/webhook/ustad-events`, `N8N_SECRET` (= `USTAD_N8N_SECRET`),
   `BOT_KEY` (= `USTAD_BOT_KEY`), `ADMIN_KEY` (= `USTAD_ADMIN_KEY`), `WHATSAPP_NUMBER`, `CHATWOOT_BASE_URL`,
   `CHATWOOT_WEBSITE_TOKEN`, `CHATWOOT_HMAC_TOKEN`. Redeploy.

### Matching secrets (they must be equal)

| App (Render / .env) | n8n variable | Used for |
|---|---|---|
| `N8N_SECRET` | `USTAD_N8N_SECRET` | n8n only accepts events carrying this header |
| `BOT_KEY` | `USTAD_BOT_KEY` | n8n → app WhatsApp bot endpoint |
| `ADMIN_KEY` | `USTAD_ADMIN_KEY` | n8n reads the reminder lists and the daily quiz |
| — | `WAHA_API_KEY` | n8n → WAHA (same value as WAHA's own `WAHA_API_KEY`) |

**No Chatwoot at all, or Chatwoot's free cloud plan (website live chat only)?** Set `SUPPORT_EMAIL` on the API: every
"Trouble signing up?" request is also emailed there through Brevo.

## Troubleshooting
- **No WhatsApp messages:** `GET /api/admin/events` (header `x-admin-key`) shows whether events reached n8n. In n8n, open
  *Executions*. In WAHA, check the session is `WORKING`.
- **Live-chat bubble missing:** `GET /api/health` → `support.chatwoot.enabled` must be `true`; the browser must be able to reach `CHATWOOT_BASE_URL`.
- **n8n "access to env vars denied":** set `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`.
- **The API is on Render's free plan:** it sleeps when idle. The workflows wait up to 90 s and retry 3 times, so the first
  reminder or bot reply after a quiet spell can take a minute — that's normal.
