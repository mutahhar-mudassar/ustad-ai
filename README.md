# Ustad AI · استاد AI

An Alpha-School-style AI teacher that teaches **Arabic to Pakistani students**: Quranic reading first (letters → harakat → Surah Al-Fatiha with meaning), then two paths that open together — **short surahs with tajweed** (Al-Kawthar, Al-Ikhlas, Al-Falaq, An-Nas; qalqala, ghunnah, ikhfa) and **Modern Standard Arabic** (greetings, pronouns, sentences, numbers). The interface works in **English, Urdu and Arabic** (right-to-left), and the teacher explains in **Urdu or English**.

- **Ustad or Ustadha** — the student picks a soft cartoon teacher who talks with lip-sync (reads English, Urdu and Arabic letters, including harakat), blinks, nods, gestures, points, holds up key-idea cards and writes on the board with a marker.
- **Teaches like a real teacher** — explain → example → quick check. Wrong answer or "explain differently" → a new explanation (4 written angles per concept, then fresh ones from Gemini). Fast learners get the short version; strugglers get analogies and hints. The teacher remembers what was tricky and recaps it next lesson.
- **Built for Pakistani students** — explanations lean on what they know from Urdu (زبر زیر پیش, shared letters and words) and fix Urdu habits (ث، ذ، ح، ص، ض، ط، ظ، ع، ق; Arabic ي with dots; ك vs ک).
- **Writing board (takhti)** — at the end of each lesson the teacher writes the lesson's Arabic letter by letter with a pen sound, hides one mistake for the student to spot (the Quran text itself is never altered — Al-Fatiha's mistake is in a translation), fixes it, then reads the board aloud.
- **Placement test** — 18 questions with "I don't know"; known topics are marked as tested out (Unit 1 first; the later units only if Unit 1 is known).
- **Practice** — multiple-choice and build-the-word drills, a writing checker with an on-screen Arabic keyboard (catches Urdu letters typed instead of Arabic ones), spaced-repetition flashcards with audio, XP, levels, streaks, 13 badges and a leaderboard.
- **Letter tracing** — trace all 28 letters with a finger on a takhti-style pad; scored in the browser (coverage, staying inside the shape, the dots). All 28 neatly = the *Khattat* badge.
- **"Say it" — pronunciation check** — the student records a word; Gemini listens and gives a score plus tips on the sounds Urdu speakers find hard (ث ذ ح ع ص ض ط ظ ق, long vowels, shadda, qalqala, ghunnah). Without the AI it becomes a self-check (your voice next to the teacher's).
- **Recorded Arabic audio** — `npm run build:audio` records every Arabic word, ayah and letter name once in both teachers' voices; the app plays those clips first, so Arabic sounds right on any phone and uses no AI quota.
- **Certificates** — finishing a unit issues a certificate (English, Urdu, Arabic) with a public verification code, downloadable as an image or printable as PDF, sent by email and WhatsApp.
- **WhatsApp daily quiz** — a question every afternoon from what the student has learned; they reply 1, 2 or 3 and earn XP (and keep their streak).
- **Support & automation** — Chatwoot live chat on sign-up/login/profile, a "can't sign up?" form that opens a Chatwoot conversation, WhatsApp (WAHA) welcome messages, milestones, daily streak reminders, weekly reports and an "Ask Ustad" WhatsApp bot — orchestrated by **n8n**.

**Stack:** plain HTML/CSS/JS frontend (Vercel) · Node + Express API (Render) · MongoDB Atlas · Google Gemini (AI + voice) · Brevo email · Cloudinary images · Chatwoot · n8n · WAHA.

---

## Run it locally (no keys needed)

Requires Node 20+.

```bash
cd backend
npm install
npm run dev
```

Open **http://localhost:4000** (the API also serves the frontend in development). With no `.env` everything still works: an in-memory store, built-in explanations, the browser's voice (or captions when the device has no Urdu/Arabic voice), and dev links instead of emails.

**Tests:** `cd backend && npm test` — course content (including the Quranic text of every surah board), core API, AI features against a mock Gemini (chat, writing check, voice, pronunciation), automation (n8n events, WhatsApp bot + daily quiz, reminders, certificates, Chatwoot identity, sign-up help) against a stand-in n8n, and the audio build script.

**The full stack (Chatwoot + n8n + WhatsApp) on your laptop:** `docker compose up -d` — see [automation/SETUP.md](automation/SETUP.md).

**Demo mode:** serve `frontend/` with any static server and open `/demo.html` — the API runs in the browser (localStorage). Regenerate its lesson data after editing the course with `npm run build:demo` in `backend/`.

---

## Project structure

```
backend/
  src/data/course-quranic.js   Unit 1 — 9 topics (letters, joining, harakat, sukoon/shadda, tanween/madd, Al-Fatiha)
  src/data/course-juz.js       Unit 2 — 6 topics (Al-Kawthar, Al-Ikhlas, qalqala, Al-Falaq, ghunnah + ikhfa, An-Nas)
  src/data/course-msa.js       Unit 3 — 3 topics (greetings, pronouns + هٰذَا/هٰذِهِ, sentences + numbers)
  src/data/placement.js        Placement test (one question per topic)
  src/routes/                  auth, lessons (+ placement), practice (+ tracing), tutor (AI + pronunciation), me (+ WhatsApp lists),
                               certificates, support (Chatwoot), bot (WhatsApp)
  src/services/                course (unit gating + placement rules), certificates, quiz (WhatsApp), gemini, events (→ n8n),
                               messages (WhatsApp texts in en/ur/ar), phone, gamification, srs, mailer, cloudinary
  scripts/build-audio.mjs      records the course's Arabic with Gemini TTS → frontend/audio (resumable, quota-aware)
  test/                        course / api / ai / automation / audio tests, mock Gemini, mock WAHA + Chatwoot
frontend/
  js/i18n.js                   English / Urdu / Arabic UI strings + RTL
  js/teacher.js                Ustad & Ustadha (SVG), animation, lip-sync, voice engine (recorded clips → Gemini voice → device voice → captions)
  js/recorder.js, pronounce.js microphone → 16 kHz WAV, the "Say it" panel
  js/letters.js                the 28 letters for tracing
  js/support.js                Chatwoot widget, WhatsApp link, help form
  js/views/                    landing, auth, dashboard, learn, placement, classroom, drills, flashcards, trace, certificates, leaderboard, profile
  audio/                       recorded Arabic clips (made by npm run build:audio)
automation/
  n8n/*.json                   4 workflows: app events · WhatsApp reminders · WhatsApp bot · WhatsApp daily quiz
  SETUP.md                     Chatwoot + WAHA + n8n setup (Docker locally, Oracle Cloud free VM, or Railway)
deploy/oracle/                 free always-on VM: docker-compose (ARM images) + Caddy HTTPS + one-command setup.sh + guide
docker-compose.yml             app + Mongo + n8n + WAHA + Chatwoot (+ Postgres, Redis) on your laptop
```

---

## Deploy (all free)

1. **MongoDB Atlas** — free M0 cluster; copy the connection string.
2. **Render (API)** — New → Blueprint → this repo (`render.yaml`). Fill in `MONGODB_URI`, `CLIENT_ORIGIN`/`APP_URL` (your Vercel URL), and the optional keys.
3. **Vercel (frontend)** — import the repo, root directory `frontend`, and put your Render URL in `frontend/vercel.json`.
4. **Optional keys** — `GEMINI_API_KEY` (aistudio.google.com — AI answers, natural voice, pronunciation check), Brevo (email; also set `SUPPORT_EMAIL` to get sign-up help requests by email), Cloudinary (photos).
5. **Recorded Arabic audio** — `cd backend && npm run build:audio`, then commit `frontend/audio/` + `frontend/js/audio-manifest.js` (resumable; re-run the next day if the free quota runs out).
6. **Chatwoot, n8n, WhatsApp — free on an Oracle Cloud ARM VM:** [deploy/oracle/README.md](deploy/oracle/README.md) — one command (`./setup.sh`) installs everything with HTTPS. Other options (laptop, Railway): [automation/SETUP.md](automation/SETUP.md).

---

## API overview

| Method & path | Purpose |
|---|---|
| `POST /api/auth/register` · `login` · `forgot` · `reset` · `resend` | Accounts (register takes phone, WhatsApp opt-in, uiLang, explainLang, teacher) |
| `GET/PATCH /api/me` · `POST /api/me/avatar` | Profile and settings |
| `GET /api/lessons` · `GET /api/lessons/:slug` · `POST /api/lessons/:slug/complete` | Course map, lesson, mastery (returns any new certificate) |
| `GET/POST /api/lessons/placement/test` | Placement test (answers checked on the server) |
| `POST /api/exercises/:slug/submit` | Record a practice set |
| `GET /api/flashcards/due` · `POST /api/flashcards/:id/review` | Spaced repetition |
| `POST /api/tutor/chat` · `explain` · `hint` · `check` · `speak` · `pronounce` | AI teacher (rate-limited, offline fallbacks); `pronounce` takes a short WAV |
| `GET/POST /api/trace` | Letter-tracing scores (best per letter) |
| `GET /api/certificates` · `GET /api/certificates/:code` (public) | Unit progress + certificates; verify a code |
| `GET /api/support/config` · `GET /api/support/identity` · `POST /api/support/registration` | Chatwoot + sign-up help |
| `POST /api/bot/whatsapp` (x-bot-key) | WhatsApp bot replies, called by n8n |
| `GET /api/admin/whatsapp/reminders?kind=streak\|weekly` · `GET /api/admin/whatsapp/quiz` · `GET /api/admin/events` (x-admin-key) | Reminder lists and the daily quiz for n8n, event log |
| `GET /api/stats` · `GET /api/leaderboard` · `GET /api/health` | Dashboard, ranks, status |

---

## Add a topic

Add an object to `course-quranic.js`, `course-juz.js` or `course-msa.js` (copy an existing one): bilingual text is `T(english, urdu)`; each concept has `ar`, `translit`, 4+ `alts` (clear rule, Urdu link/analogy, real-life, step-by-step), `example`, `exampleAlts`, `points`, `tip` and a `q`; plus a `board` (segments + one `mistake`), 5 `drills` and `cards`. Add one placement question to `placement.js`, then run `npm test` (the course test checks the whole shape) and `npm run build:demo`. Quran boards must set `quran: true` — their spot-the-mistake may only change a meaning (`field: "note"`), never the ayah.

## Security notes

- API keys stay on the server. Passwords use bcrypt; JWT sessions; verify/reset tokens are hashed and single-use.
- Rate limits per account (not per IP, so a school network isn't locked out), per phone for the WhatsApp bot, per contact for the help form.
- n8n only accepts events with the shared secret; the bot and admin endpoints need their own keys. Events never contain passwords or tokens.
- Chatwoot identity validation (HMAC) stops anyone from posing as another student in live chat.
- Quranic text is never altered by the app (a test compares every surah board with the reference text); the AI is told to quote the Quran exactly or not at all, and to refer fiqh questions to a scholar. Have a qualified teacher review the course before real students use it.
- Certificates can be verified by anyone with the code; a certificate shows only the name, unit and date.
