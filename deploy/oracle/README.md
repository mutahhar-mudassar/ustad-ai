# Deploy Ustad AI for free — Oracle Cloud ARM VM + the free app stack

Everything below costs nothing. Two sign-ups ask for a card only to verify you (Oracle; Gemini doesn't).

| Part | Where | Free plan notes |
|---|---|---|
| Frontend (HTML/CSS/JS + recorded audio) | **Vercel** | Hobby plan |
| API (Express) | **Render** | Free web service — sleeps after ~15 idle minutes, wakes on the next request (the n8n workflows wait up to 90 s and retry) |
| Database | **MongoDB Atlas** | M0 cluster |
| Images / email / AI | **Cloudinary**, **Brevo**, **Gemini** | Free tiers |
| n8n + WAHA (WhatsApp) + Chatwoot + HTTPS | **Oracle Cloud Always Free** ARM VM (this folder) | Always on. Stay within **2 OCPUs and 12 GB RAM** in total |

> **Oracle's limit changed in 2026.** The Always Free Ampere A1 allowance is now 2 OCPUs / 12 GB (it used to be 4 / 24).
> Instances above the limit get disabled, so create the VM at **2 OCPUs / 12 GB or less**. The whole stack here runs comfortably in that.

---

## 1. App stack (if you haven't yet)

1. **MongoDB Atlas** → free M0 cluster → copy the connection string.
2. **Render** → New → Blueprint → this repo (`render.yaml`). Fill in `MONGODB_URI`, `CLIENT_ORIGIN` and `APP_URL` (your Vercel URL), `GEMINI_API_KEY`, Brevo, Cloudinary.
3. **Vercel** → import the repo, root directory `frontend`. Put your Render URL in `frontend/vercel.json`.
4. *(Optional, recommended)* **Recorded Arabic audio** — on your laptop, in `backend/`: `npm install` then `npm run build:audio`
   (needs `GEMINI_API_KEY` in `backend/.env`). It records every Arabic word, ayah and letter name in both teachers' voices
   into `frontend/audio/`. The free text-to-speech quota is small, so it stops when the day's quota is used —
   run it again the next day and it continues. Commit `frontend/audio/` and `frontend/js/audio-manifest.js`; Vercel serves them.

## 2. Create the Oracle VM

1. Sign up at **cloud.oracle.com** (Free Tier; card for verification). Pick a **home region** close to Pakistan with good
   capacity — e.g. *UAE East (Dubai)*, *Saudi Arabia West (Jeddah)* or *India South (Hyderabad)*. You can't change it later.
2. **Compute → Instances → Create instance**
   - Image: **Canonical Ubuntu 24.04** (or 22.04)
   - Shape: **Ampere → VM.Standard.A1.Flex**, **2 OCPUs, 12 GB** (or 1 OCPU / 6 GB — also enough)
   - Networking: create a new VCN with a **public subnet**, *Assign a public IPv4 address* ✔
   - SSH keys: upload your public key (or let Oracle generate one and download it)
   - Boot volume: default (≈47 GB) is fine
   - *"Out of capacity"?* Try another availability domain, or again later — A1 capacity frees up through the day.
3. **Open ports 80 and 443**: Networking → Virtual cloud networks → your VCN → *Security Lists* → Default →
   **Add Ingress Rules**: source `0.0.0.0/0`, TCP, destination port `80`; add another for `443`.

## 3. Run the setup script on the VM

```bash
ssh ubuntu@<your-vm-ip>
git clone <your repo URL> ustad-ai          # or upload the project zip with scp and unzip it
cd ustad-ai/deploy/oracle
USTAD_API_URL=https://<your-api>.onrender.com ./setup.sh
```

It installs Docker, opens the VM's own firewall, makes free HTTPS hostnames from your IP
(`n8n.<ip>.sslip.io`, `waha.<ip>.sslip.io`, `chat.<ip>.sslip.io` — Caddy gets the certificates), generates every secret
into `.env`, creates Chatwoot's database and starts everything. At the end it prints the addresses and the values to copy into Render.

*Own domain instead?* Create a free **DuckDNS** name (e.g. `ustad.duckdns.org`, which also answers for `*.ustad.duckdns.org`)
pointing at the VM, then run `BASE_DOMAIN=ustad.duckdns.org USTAD_API_URL=… ./setup.sh`.

*Already have `ADMIN_KEY`, `BOT_KEY`, `N8N_SECRET` on Render?* Pass them to the script the first time
(`ADMIN_KEY=… BOT_KEY=… N8N_SECRET=… USTAD_API_URL=… ./setup.sh`) so both sides match.

## 4. Connect the pieces (10 minutes)

1. **Render → Environment**: add the five values the script printed (`N8N_WEBHOOK_URL`, `N8N_SECRET`, `ADMIN_KEY`, `BOT_KEY`, `CHATWOOT_BASE_URL`) and `WHATSAPP_NUMBER` (your bot number, e.g. `923001234567`). Save → redeploy.
2. **n8n** (`https://n8n.…`): create the owner account. The four workflows are already imported and active:
   App events · WhatsApp reminders · WhatsApp bot · WhatsApp daily quiz.
3. **WhatsApp** (`https://waha.…/dashboard`, user `admin`, password in `.env` → `WAHA_DASHBOARD_PASSWORD`): start the session
   `default` and scan the QR code with the bot phone (WhatsApp → Linked devices → Link a device).
   Use a **separate number** for the bot, not your personal one — WAHA works through WhatsApp Web.
4. **Chatwoot** (`https://chat.…`): create your admin account, then follow *Chatwoot* in [automation/SETUP.md](../../automation/SETUP.md)
   (website inbox → `CHATWOOT_WEBSITE_TOKEN` / `CHATWOOT_HMAC_TOKEN` on Render; "Sign-up help" API inbox →
   put its identifier in `.env` as `CHATWOOT_SIGNUP_INBOX_IDENTIFIER`, then `sudo docker compose up -d n8n`; WAHA's Chatwoot app).
5. **Test**: sign up in the app with your WhatsApp number → welcome message. Send `quiz` to the bot → a question; reply `1`, `2` or `3`.

## Daily use

```bash
cd ~/ustad-ai/deploy/oracle
sudo docker compose ps                      # everything "running"?
sudo docker compose logs -f --tail 50 n8n   # or waha, chatwoot, caddy
sudo docker compose pull && sudo docker compose up -d    # update images
```
Backups: the data lives in Docker volumes (`n8n_data`, `waha_sessions`, `postgres_data`). Oracle also lets you schedule free
boot-volume backups (up to 5).

## Optional: run the API on the VM too (no sleeping)

Render's free service sleeps; the VM doesn't. To run the API here as well: create `.env.api` with `MONGODB_URI`, `JWT_SECRET`,
`CLIENT_ORIGIN`, `APP_URL`, `GEMINI_API_KEY`, `BREVO_*`, `CLOUDINARY_URL`, `WHATSAPP_NUMBER`, `CHATWOOT_*`; in `.env` set
`API_HOST=api.<BASE_DOMAIN>` and `USTAD_API_URL=http://app:4000`; run `./setup.sh` again and
`sudo docker compose --profile api up -d --build`. Then point `frontend/vercel.json` at `https://api.<BASE_DOMAIN>`.

## Staying free — things to know

- **Oracle Always Free**: keep the total at **2 OCPUs / 12 GB** for A1. Oracle can reclaim Always Free instances it
  considers idle — over 7 days, CPU (95th percentile), network *and* (for A1) memory use all under 20%. Chatwoot alone keeps
  1–2 GB of memory busy, which normally keeps this stack above the memory threshold; check *Metrics* on the instance page now and then.
  Upgrading the account to *Pay As You Go* keeps the same free allowances and only charges above them — set a budget alert if you do.
- **Render free**: the API sleeps after ~15 idle minutes and the first request takes up to a minute. The n8n workflows
  wait 90 s and retry 3 times, so reminders and the WhatsApp bot still go through.
- **Gemini free tier**: has per-minute and per-day limits. The app falls back to written explanations, the browser voice
  and the self-check if the AI is busy — and pre-recorded audio (`npm run build:audio`) means Arabic speech uses no quota at all.
- **WhatsApp via WAHA** uses WhatsApp Web. Keep messages to students who opted in (the app already does), and don't blast
  unknown numbers — WhatsApp can ban numbers that spam.

## Troubleshooting

- **HTTPS doesn't come up**: `sudo docker compose logs caddy`. Usually port 80/443 isn't open in the *Security List* (step 2.3),
  or the hostname doesn't point at the VM yet (DuckDNS). sslip.io names work immediately.
- **`no matching manifest for linux/arm64`** when pulling Chatwoot: set `CHATWOOT_IMAGE` in `.env` to a multi-arch Chatwoot
  build (Docker Hub lists community ARM64 builds of each Chatwoot release) and run `./setup.sh` again.
- **Chatwoot keeps restarting**: `sudo docker compose logs chatwoot`; if it mentions the database, run
  `rm .chatwoot-prepared && ./setup.sh` to prepare it again.
- **n8n can't reach the API**: open `USTAD_API_URL/api/health` in a browser — on Render's free plan wait a minute for it to wake.
