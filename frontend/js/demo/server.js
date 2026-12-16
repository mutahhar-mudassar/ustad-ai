// Demo mode: the whole API running inside the browser, stored in localStorage.
// Same rules as the real backend (unit gating, placement, XP, streaks, badges, SM-2, memory, spot-the-mistake bonus,
// writing checker, letter tracing, certificates), but no Gemini, email, WhatsApp, Chatwoot or photo uploads. Used when window.USTAD_DEMO is true.
import LESSONS_RAW from "./lessons.js";

const LESSONS = LESSONS_RAW.lessons.slice().sort((a, b) => a.order - b.order);
const PLACEMENT = LESSONS_RAW.placement;
const KEY = "ustad_demo_db_v1";
const DAY = 86400000;
const R = (en, ur, ar = en) => ({ en, ur, ar });

const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
const today = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);
const clone = (x) => JSON.parse(JSON.stringify(x));

function seed() {
  const bot = (name, xp, streak) => ({ _id: uuid(), name, email: `${name.split(" ")[0].toLowerCase()}@sample.demo`, sample: true, xp, streak: { count: streak, lastActiveDate: today() }, badges: [], weakSpots: [] });
  return { users: [bot("Ayesha (sample)", 420, 5), bot("Bilal (sample)", 260, 2), bot("Hamza (sample)", 90, 1)], progress: [], cards: [], attempts: [], activity: [], support: [], certificates: [] };
}
let memDb = null;
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { return memDb || (memDb = seed()); } }
function save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { memDb = db; } }

class DemoError extends Error { constructor(status, message) { super(message); this.status = status; } }
const fail = (status, message) => { throw new DemoError(status, message); };

async function sha(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function str(v, { min = 0, max = 200, name = "field" } = {}) {
  if (typeof v !== "string") fail(400, `${name} is required.`);
  const s = v.trim();
  if (s.length < min) fail(400, `${name} must be at least ${min} characters.`);
  if (s.length > max) fail(400, `${name} must be at most ${max} characters.`);
  return s;
}
function normalizePhone(input) {
  if (input === undefined || input === null || String(input).trim() === "") return null;
  let d = String(input).trim().replace(/[\s\-().]/g, "");
  if (d.startsWith("+")) d = d.slice(1); else if (d.startsWith("00")) d = d.slice(2); else if (/^03\d{9}$/.test(d)) d = "92" + d.slice(1); else if (/^3\d{9}$/.test(d)) d = "92" + d;
  if (!/^\d{10,15}$/.test(d) || (d.startsWith("92") && !/^923\d{9}$/.test(d))) fail(400, "Please enter a valid mobile number, e.g. 0300 1234567.");
  return d;
}
function readPrefs(body = {}) {
  const out = {};
  if (body.uiLang !== undefined) { if (!["en", "ur", "ar"].includes(body.uiLang)) fail(400, "Unknown language."); out.uiLang = body.uiLang; }
  if (body.explainLang !== undefined) { if (!["en", "ur"].includes(body.explainLang)) fail(400, "Explanations can be in English or Urdu."); out.explainLang = body.explainLang; }
  if (body.teacher !== undefined) { if (!["ustad", "ustadha"].includes(body.teacher)) fail(400, "Choose Ustad or Ustadha."); out.teacher = body.teacher; }
  if (body.phone !== undefined) out.phone = normalizePhone(body.phone);
  if (body.whatsappOptIn !== undefined) out.whatsappOptIn = body.whatsappOptIn === true;
  return out;
}

/* ---------- gamification (mirrors backend/src/services/gamification.js) ---------- */
const B = (icon, en, ur, ar, den, dur, dar) => ({ icon, name: { en, ur, ar }, description: { en: den, ur: dur, ar: dar } });
const BADGES = {
  "first-lesson": B("🎓", "First Steps", "پہلا قدم", "الخطوة الأولى", "Mastered your first topic", "پہلا سبق مکمل کیا", "أتقنت أول درس"),
  "three-lessons": B("🚀", "On a Roll", "زبردست رفتار", "انطلاقة رائعة", "Mastered three topics", "تین اسباق مکمل کیے", "أتقنت ثلاثة دروس"),
  "all-lessons": B("🏆", "Arabic Graduate", "عربی کا فاضل", "خرّيج العربية", "Mastered every topic", "تمام اسباق مکمل کیے", "أتقنت كل الدروس"),
  perfect: B("💎", "Flawless", "بے داغ", "بلا أخطاء", "Every answer right first time in a topic", "ایک سبق میں ہر جواب پہلی بار درست", "كل الإجابات صحيحة من أول مرة"),
  "practice-pro": B("✍️", "Practice Pro", "مشق کا ماہر", "بطل التمارين", "Passed your first practice set", "پہلی مشق مکمل کی", "اجتزت أول تمرين"),
  "streak-3": B("🔥", "Warming Up", "گرم جوشی", "بداية حماسية", "3-day learning streak", "۳ دن کا اسٹریک", "سلسلة ٣ أيام"),
  "streak-7": B("⚡", "Unstoppable", "نہ رکنے والا", "لا يتوقف", "7-day learning streak", "۷ دن کا اسٹریک", "سلسلة ٧ أيام"),
  "flashcard-fan": B("🧠", "Memory Master", "یادداشت کا ماہر", "سيد الذاكرة", "Reviewed 20 flashcards", "۲۰ فلیش کارڈ دہرائے", "راجعت ٢٠ بطاقة"),
  curious: B("💬", "Curious Mind", "جستجو والا ذہن", "عقل فضولي", "Asked your teacher 5 questions", "استاد سے ۵ سوال پوچھے", "سألت معلّمك ٥ أسئلة"),
  "head-start": B("🎯", "Head Start", "آگے سے آغاز", "بداية متقدمة", "Tested out of a topic in the placement test", "جانچ ٹیسٹ سے کوئی سبق پار کیا", "تجاوزت درسًا في اختبار تحديد المستوى"),
  fatiha: B("📖", "Al-Fatiha Reader", "الفاتحہ پڑھنے والا", "قارئ الفاتحة", "Read Surah Al-Fatiha with meaning", "سورۃ الفاتحہ معنی کے ساتھ پڑھی", "قرأت سورة الفاتحة بمعانيها"),
  "three-quls": B("🛡️", "The Three Quls", "تینوں قل", "المعوّذات", "Studied Al-Ikhlas, Al-Falaq and An-Nas", "الاخلاص، الفلق اور الناس کے اسباق مکمل کیے", "درست الإخلاص والفلق والناس"),
  khattat: B("🖋️", "Khattat", "خطاط", "خطّاط", "Traced all 28 letters neatly", "تمام ۲۸ حروف صفائی سے لکھے", "تتبّعت الحروف الثمانية والعشرين بإتقان"),
};
const TRACE_GOOD = 70;
function levelInfo(xp) {
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  const floor = (level - 1) ** 2 * 100, next = level ** 2 * 100;
  return { level, levelFloorXp: floor, nextLevelXp: next, progress: (xp - floor) / (next - floor) };
}
function nextStreak(u) {
  const s = u.streak || { count: 0, lastActiveDate: null };
  if (s.lastActiveDate === today()) return s;
  if (s.lastActiveDate === today(Date.now() - DAY)) return { count: s.count + 1, lastActiveDate: today() };
  return { count: 1, lastActiveDate: today() };
}
function award(db, u, xp, reason) {
  u.streak = nextStreak(u);
  u.xp = (u.xp || 0) + xp;
  const owned = new Set(u.badges || []), earned = [];
  const add = (c) => { if (!owned.has(c)) { owned.add(c); earned.push(c); } };
  const mine = db.progress.filter((p) => p.userId === u._id && p.status === "mastered");
  const studied = mine.filter((p) => !p.placed).length;
  if (studied >= 1) add("first-lesson");
  if (studied >= 3) add("three-lessons");
  if (mine.length >= LESSONS.length) add("all-lessons");
  if (mine.some((p) => p.perfect)) add("perfect");
  if (db.attempts.some((a) => a.userId === u._id && a.passed)) add("practice-pro");
  if (mine.some((p) => p.placed)) add("head-start");
  if (mine.some((p) => p.slug === "fatiha" && !p.placed)) add("fatiha");
  if (["ikhlas", "falaq", "nas"].every((sl) => mine.some((p) => p.slug === sl && !p.placed))) add("three-quls");
  if (Object.values(u.traced || {}).filter((v) => v >= TRACE_GOOD).length >= 28) add("khattat");
  if (u.streak.count >= 3) add("streak-3");
  if (u.streak.count >= 7) add("streak-7");
  if ((u.reviews || 0) >= 20) add("flashcard-fan");
  if ((u.questionsAsked || 0) >= 5) add("curious");
  u.badges = [...owned];
  if (xp > 0) db.activity.push({ userId: u._id, date: today(), xp, reason, at: Date.now() });
  return { xpGained: xp, xp: u.xp, ...levelInfo(u.xp), streak: u.streak, newBadges: earned.map((code) => ({ code, ...BADGES[code] })) };
}

/* ---------- SM-2 ---------- */
const QUALITY = { again: 1, hard: 3, good: 4, easy: 5 };
function review(card, rating, now = Date.now()) {
  const q = QUALITY[rating];
  let { easeFactor = 2.5, intervalDays = 0, repetitions = 0 } = card;
  if (q < 3) { repetitions = 0; intervalDays = 0; }
  else { repetitions += 1; intervalDays = repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.round(intervalDays * easeFactor); }
  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  return { easeFactor: Number(easeFactor.toFixed(2)), intervalDays, repetitions, dueDate: q < 3 ? now + 60000 : now + intervalDays * DAY, lastReviewed: now };
}

/* ---------- helpers ---------- */
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, emailVerified: true, avatarUrl: null, xp: u.xp || 0, ...levelInfo(u.xp || 0),
  streak: u.streak || { count: 0, lastActiveDate: null }, badges: u.badges || [], createdAt: u.createdAt,
  phone: u.phone || null, whatsappOptIn: !!u.whatsappOptIn, uiLang: u.uiLang || "en", explainLang: u.explainLang || "ur", teacher: u.teacher || "ustad", placement: u.placement || null });
const getTopic = (slug) => LESSONS.find((t) => t.slug === slug) || null;
// Course rules (mirrors backend/src/services/course.js): Unit 1 in order; after Al-Fatiha, Units 2 and 3 both open.
const UNITS = [
  { id: "quran", title: { en: "Quranic reading", ur: "قرآن پڑھنا", ar: "قِرَاءَةُ الْقُرْآنِ" } },
  { id: "juz", title: { en: "Short surahs and tajweed", ur: "چھوٹی سورتیں اور تجوید", ar: "قِصَارُ السُّوَرِ وَالتَّجْوِيدُ" } },
  { id: "msa", title: { en: "Modern Standard Arabic", ur: "جدید فصیح عربی", ar: "اَلْعَرَبِيَّةُ الْفُصْحَى" } },
];
const UNIT_GATE = { juz: "fatiha", msa: "fatiha" };
const PREREQ = {};
for (const un of UNITS) { const ts = LESSONS.filter((t) => t.unit === un.id); ts.forEach((t, i) => { PREREQ[t.slug] = i === 0 ? UNIT_GATE[un.id] || null : ts[i - 1].slug; }); }
function statuses(db, uid) {
  const mine = new Map(db.progress.filter((x) => x.userId === uid).map((x) => [x.slug, x]));
  const mastered = (sl) => mine.get(sl)?.status === "mastered";
  const out = new Map();
  for (const t of LESSONS) { const pre = PREREQ[t.slug]; out.set(t.slug, { status: mastered(t.slug) ? "mastered" : !pre || mastered(pre) ? "available" : "locked", progress: mine.get(t.slug) || null }); }
  return out;
}
function placementResult(correctBySlug) {
  const known = new Set();
  for (const t of LESSONS) { const pre = PREREQ[t.slug]; if (correctBySlug[t.slug] && (!pre || known.has(pre))) known.add(t.slug); }
  if (known.size === LESSONS.length) known.delete(LESSONS[LESSONS.length - 1].slug);
  return { testedOut: LESSONS.filter((t) => known.has(t.slug)), start: LESSONS.find((t) => !known.has(t.slug)) };
}
// Certificates (mirrors backend/src/services/certificates.js)
const countsForCert = (p) => p?.status === "mastered" && (!p.placed || p.exercisePassed);
function unitProgress(db, uid) {
  const by = new Map(db.progress.filter((x) => x.userId === uid).map((x) => [x.slug, x]));
  return UNITS.map((un) => {
    const ts = LESSONS.filter((t) => t.unit === un.id), done = ts.filter((t) => countsForCert(by.get(t.slug)));
    return { unit: un.id, title: un.title, total: ts.length, done: done.length, eligible: done.length === ts.length,
      needPractice: ts.filter((t) => { const p = by.get(t.slug); return p?.status === "mastered" && p.placed && !p.exercisePassed; }).map((t) => ({ slug: t.slug, title: t.title })),
      avgMastery: done.length ? Math.round(done.reduce((a, t) => a + (by.get(t.slug).masteryScore || 0), 0) / done.length) : 0 };
  });
}
const certUrl = (code) => `${location.origin}${location.pathname}#/certificate/${code}`;
const publicCert = (c) => ({ code: c.code, unit: c.unit, unitTitle: UNITS.find((x) => x.id === c.unit).title, name: c.name, teacher: c.teacher, topics: c.topics, avgMastery: c.avgMastery, issuedAt: c.issuedAt, url: certUrl(c.code) });
function issueEarned(db, u) {
  db.certificates ||= [];
  const out = [];
  for (const up of unitProgress(db, u._id)) {
    if (!up.eligible || db.certificates.some((c) => c.userId === u._id && c.unit === up.unit)) continue;
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = crypto.getRandomValues(new Uint8Array(8)), s8 = [...r].map((x) => A[x % 32]).join("");
    const c = { code: `UA-${s8.slice(0, 4)}-${s8.slice(4)}`, userId: u._id, unit: up.unit, name: u.name, teacher: u.teacher || "ustad", topics: up.total, avgMastery: up.avgMastery, issuedAt: Date.now() };
    db.certificates.push(c); out.push(publicCert(c));
  }
  return out;
}
function unlocked(db, uid, slug) {
  const topic = getTopic(slug);
  if (!topic) fail(404, "Topic not found.");
  const st = statuses(db, uid).get(slug);
  if (st.status === "locked") fail(403, PREREQ[slug] === "fatiha" ? "Finish Unit 1 (up to Al-Fatiha) to unlock this unit." : "Master the previous topic first to unlock this one.");
  return { topic, ...st };
}
function addCards(db, uid, t) {
  t.cards.forEach((c, i) => { const cardId = `${t.slug}:${i}`;
    if (!db.cards.some((x) => x.userId === uid && x.cardId === cardId)) db.cards.push({ _id: uuid(), userId: uid, cardId, slug: t.slug, easeFactor: 2.5, intervalDays: 0, repetitions: 0, dueDate: Date.now() }); });
}
function seeded(seed) { let h = 2166136261; for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
function orderFor(uid, i, n) { const rnd = seeded(`${uid}:${i}`); const idx = [...Array(n).keys()]; for (let k = n - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [idx[k], idx[j]] = [idx[j], idx[k]]; } return idx; }

// Writing checker (offline version of the backend's): Urdu letters typed instead of Arabic ones.
const URDU_TO_ARABIC = { "ک": "ك", "ی": "ي", "ہ": "ه", "ھ": "ه", "ۃ": "ة", "ے": "ي", "ں": "ن", "ۓ": "ئ", "ۂ": "ه" };
const NOT_IN_ARABIC = ["پ", "چ", "ژ", "گ", "ٹ", "ڈ", "ڑ"];
function offlineCheck(text, lang) {
  const t = (en, ur) => (lang === "ur" ? ur : en);
  const comments = [];
  const fixed = [...text].map((ch) => URDU_TO_ARABIC[ch] || ch).join("");
  const swapped = [...new Set([...text].filter((ch) => URDU_TO_ARABIC[ch]))];
  swapped.forEach((ch) => comments.push({ kind: "issue", text: t(`"${ch}" is the Urdu letter. Arabic writes it as "${URDU_TO_ARABIC[ch]}".`, `"${ch}" اردو کا حرف ہے۔ عربی میں یہ "${URDU_TO_ARABIC[ch]}" لکھا جاتا ہے۔`) }));
  const foreign = [...new Set([...text].filter((ch) => NOT_IN_ARABIC.includes(ch)))];
  if (foreign.length) comments.push({ kind: "issue", text: t(`${foreign.join(" ")} don't exist in Arabic — they're Urdu-only letters.`, `${foreign.join(" ")} عربی میں نہیں ہوتے — یہ صرف اردو کے حروف ہیں۔`) });
  if (/[a-z]/i.test(text)) comments.push({ kind: "tip", text: t("Write the Arabic in Arabic script — use the keyboard below.", "عربی کو عربی رسم الخط میں لکھیں — نیچے والا کی بورڈ استعمال کریں۔") });
  if (/[؀-ۿ]/.test(text) && !/[ً-ْ]/.test(text)) comments.push({ kind: "tip", text: t("Add harakat (َ ِ ُ ْ ّ) so the reading is clear.", "حرکات (َ ِ ُ ْ ّ) لگائیں تاکہ پڑھائی واضح ہو۔") });
  const ok = !swapped.length && !foreign.length && !/[a-z]/i.test(text);
  if (ok) comments.unshift({ kind: "good", text: t("All the letters are proper Arabic letters. Well done!", "سارے حروف درست عربی حروف ہیں۔ شاباش!") });
  return { summary: ok ? t("Looks good! A full grammar check needs the AI on the real server.", "اچھا لگ رہا ہے! مکمل گرامر چیک اصل سرور پر AI سے ہوتا ہے۔") : t("A few letters need fixing — here's your sentence with Arabic letters.", "کچھ حروف درست کرنے ہیں — یہ رہا آپ کا جملہ عربی حروف کے ساتھ۔"),
    corrected: fixed !== text ? fixed : null, comments: comments.slice(0, 5), source: "offline" };
}

/* ---------- routes ---------- */
export async function handle(method, path, body = {}, token = null) {
  const db = load();
  const me = token ? db.users.find((u) => `demo.${u._id}` === token) : null;
  const needAuth = () => { if (!me) fail(401, "Please log in."); return me; };
  const done = (data) => { save(db); return clone(data); };
  const [p, query = ""] = path.split("?");
  const seg = p.split("/").filter(Boolean);
  const S = (...parts) => seg.length === parts.length && parts.every((x, i) => x === "*" || x === seg[i]);
  const lang = (b) => (["en", "ur"].includes(b?.lang) ? b.lang : me?.explainLang || "ur");

  if (method === "GET" && S("health")) return { ok: true, store: "browser", demo: true, features: { ai: false, voice: false, pronounce: false, email: false, avatars: false, automation: false }, voices: [], support: { chatwoot: { enabled: false }, whatsapp: { enabled: false }, helpForm: true } };
  if (method === "GET" && S("support", "config")) return { chatwoot: { enabled: false }, whatsapp: { enabled: false }, helpForm: true };
  if (method === "POST" && S("support", "registration")) {
    const name = str(body.name, { min: 2, max: 60, name: "Name" }); const contact = str(body.contact, { min: 5, max: 120, name: "Email or WhatsApp number" }); str(body.message, { min: 5, max: 1000, name: "Message" });
    db.support.push({ _id: uuid(), name, contact, message: body.message, at: Date.now() });
    return done({ ok: true, ticket: db.support.at(-1)._id, whatsapp: false });
  }

  if (method === "POST" && S("auth", "register")) {
    const name = str(body.name, { min: 2, max: 60, name: "Name" });
    const email = str(body.email, { max: 120, name: "Email" }).toLowerCase();
    const password = str(body.password, { min: 8, max: 100, name: "Password" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, "Please enter a valid email address.");
    if (db.users.some((u) => u.email === email)) fail(409, "An account with this email already exists.");
    const prefs = readPrefs(body);
    if (prefs.whatsappOptIn && !prefs.phone) fail(400, "Add your WhatsApp number to get WhatsApp reminders.");
    if (prefs.phone && db.users.some((u) => u.phone === prefs.phone)) fail(409, "This WhatsApp number is already linked to another account.");
    const u = { _id: uuid(), name, email, passwordHash: await sha(password), xp: 0, streak: { count: 0, lastActiveDate: null }, badges: [], reviews: 0, questionsAsked: 0, weakSpots: [],
      phone: null, whatsappOptIn: false, uiLang: "en", explainLang: "ur", teacher: "ustad", placement: null, ...prefs, createdAt: Date.now() };
    db.users.push(u);
    return done({ token: `demo.${u._id}`, user: publicUser(u) });
  }
  if (method === "POST" && S("auth", "login")) {
    const email = str(body.email, { name: "Email" }).toLowerCase();
    const u = db.users.find((x) => x.email === email && !x.sample);
    if (!u || u.passwordHash !== (await sha(String(body.password || "")))) fail(401, "Wrong email or password.");
    return done({ token: `demo.${u._id}`, user: publicUser(u) });
  }
  if (method === "GET" && S("auth", "verify", "*")) return { ok: true };
  if (method === "POST" && S("auth", "resend")) return { ok: true };
  if (method === "POST" && S("auth", "forgot")) {
    const email = str(body.email, { name: "Email" }).toLowerCase();
    const u = db.users.find((x) => x.email === email && !x.sample);
    let devLink;
    if (u) { u.resetToken = uuid(); u.resetExpires = Date.now() + 3600000; devLink = `${location.origin}${location.pathname}#/reset?token=${u.resetToken}`; }
    return done({ ok: true, message: "If that email has an account, a reset link is on its way.", ...(devLink ? { devLink } : {}) });
  }
  if (method === "POST" && S("auth", "reset")) {
    const u = db.users.find((x) => x.resetToken && x.resetToken === body.token);
    if (!u || u.resetExpires < Date.now()) fail(400, "This reset link is invalid or has expired.");
    u.passwordHash = await sha(str(body.password, { min: 8, max: 100, name: "Password" })); u.resetToken = null;
    return done({ ok: true });
  }

  if (method === "GET" && S("me")) return publicUser(needAuth());
  if (method === "PATCH" && S("me")) {
    const u = needAuth(); const patch = readPrefs(body);
    if (body.name !== undefined) patch.name = str(body.name, { min: 2, max: 60, name: "Name" });
    const phone = patch.phone !== undefined ? patch.phone : u.phone, optIn = patch.whatsappOptIn !== undefined ? patch.whatsappOptIn : !!u.whatsappOptIn;
    if (optIn && !phone) fail(400, "Add your WhatsApp number to get WhatsApp reminders.");
    Object.assign(u, patch);
    return done(publicUser(u));
  }
  if (method === "POST" && S("me", "avatar")) fail(503, "Photo uploads are off in the demo (they need Cloudinary on the real server).");

  if (method === "GET" && S("lessons")) {
    const u = needAuth(), st = statuses(db, u._id);
    return clone(LESSONS.map((t) => { const s = st.get(t.slug); return { slug: t.slug, order: t.order, title: t.title, emoji: t.emoji, summary: t.summary, unit: t.unit,
      concepts: t.concepts.map((c) => c.name), status: s.status, masteryScore: s.progress?.masteryScore || 0, perfect: !!s.progress?.perfect, exercisePassed: !!s.progress?.exercisePassed, placed: !!s.progress?.placed }; }));
  }
  if (method === "GET" && S("lessons", "placement", "test")) {
    const u = needAuth();
    return clone({ done: !!u.placement?.done, result: u.placement || null, questions: PLACEMENT.map((q, i) => { const order = orderFor(u._id, i, q.choices.length); const t = getTopic(q.topic);
      return { i, topic: { slug: t.slug, title: t.title, unit: t.unit }, prompt: q.prompt, ar: q.ar || null, choices: order.map((o) => q.choices[o]) }; }) });
  }
  if (method === "POST" && S("lessons", "placement", "test")) {
    const u = needAuth();
    const answers = Array.isArray(body.answers) ? body.answers : [];
    if (answers.length !== PLACEMENT.length) fail(400, `Send ${PLACEMENT.length} answers.`);
    const correct = PLACEMENT.map((q, i) => { const a = Number(answers[i]); return a >= 0 && orderFor(u._id, i, q.choices.length)[a] === q.answer; });
    const { testedOut: tested, start } = placementResult(Object.fromEntries(PLACEMENT.map((q, i) => [q.topic, correct[i]])));
    for (const t of tested) {
      let pr = db.progress.find((x) => x.userId === u._id && x.slug === t.slug);
      if (pr?.status === "mastered") continue;
      if (!pr) { pr = { _id: uuid(), userId: u._id, slug: t.slug }; db.progress.push(pr); }
      Object.assign(pr, { status: "mastered", placed: true, masteryScore: 80, perfect: false, completions: 0, exercisePassed: false });
      addCards(db, u._id, t);
    }
    const firstTime = !u.placement?.done;
    u.placement = { done: true, score: correct.filter(Boolean).length, total: PLACEMENT.length, startSlug: start.slug, testedOut: tested.length, at: Date.now() };
    const r = award(db, u, firstTime ? 30 : 0, R("Placement test", "جانچ ٹیسٹ", "اختبار تحديد المستوى"));
    return done({ ...r, placement: u.placement, correct, start: { slug: start.slug, title: start.title, order: start.order } });
  }
  if (method === "GET" && S("lessons", "*")) {
    const u = needAuth(); const { topic, status } = unlocked(db, u._id, seg[1]);
    const idx = LESSONS.indexOf(topic), spots = u.weakSpots || [];
    const recap = spots.find((w) => w.slug !== topic.slug) || spots.find((w) => w.slug === topic.slug) || null;
    const mastered = db.progress.filter((x) => x.userId === u._id && x.status === "mastered").length;
    return clone({ ...topic, status, next: LESSONS[idx + 1]?.slug || null, recap, learner: { firstName: u.name.split(" ")[0], returning: mastered > 0, streak: u.streak?.count || 0 } });
  }
  if (method === "POST" && S("lessons", "*", "complete")) {
    const u = needAuth(); const { topic, progress } = unlocked(db, u._id, seg[1]);
    const total = topic.concepts.length, firstTry = Math.max(0, Math.min(total, Number(body.firstTry) || 0));
    const masteryScore = Math.round(60 + (40 * firstTry) / total), perfect = firstTry === total, firstTime = progress?.status !== "mastered";
    let pr = progress; if (!pr) { pr = { _id: uuid(), userId: u._id, slug: topic.slug }; db.progress.push(pr); }
    Object.assign(pr, { status: "mastered", placed: false, masteryScore: Math.max(masteryScore, pr.masteryScore || 0), perfect: perfect || !!pr.perfect, completions: (pr.completions || 0) + 1, exercisePassed: !!pr.exercisePassed });
    addCards(db, u._id, topic);
    const struggled = Array.isArray(body.struggled) ? body.struggled.map(String) : [];
    let weak = (u.weakSpots || []).filter((w) => `${w.slug}:${w.conceptId}` !== String(body.recapped || ""));
    for (const c of topic.concepts.filter((c) => struggled.includes(c.id))) {
      weak = weak.filter((w) => !(w.slug === topic.slug && w.conceptId === c.id));
      weak.unshift({ slug: topic.slug, topicTitle: topic.title, conceptId: c.id, name: c.name, point: c.points[0], ar: c.ar, at: Date.now() });
    }
    const solid = topic.concepts.filter((c) => !struggled.includes(c.id)).map((c) => c.id);
    u.weakSpots = weak.filter((w) => !(w.slug === topic.slug && solid.includes(w.conceptId))).slice(0, 6);
    const bugBonus = body.bugCaught === true && firstTime ? 15 : 0;
    const r = award(db, u, (firstTime ? 100 + 20 * firstTry : 20) + bugBonus, firstTime ? R(`Mastered ${topic.title.en}`, `مکمل کیا: ${topic.title.ur}`, `أتقنت: ${topic.title.en}`) : R(`Reviewed ${topic.title.en}`, `دہرایا: ${topic.title.ur}`, `راجعت: ${topic.title.en}`));
    return done({ ...r, masteryScore, perfect, bugBonus, weakSpots: u.weakSpots.length, nextUnlocked: LESSONS[LESSONS.indexOf(topic) + 1]?.slug || null, newCertificates: issueEarned(db, u) });
  }

  if (method === "POST" && S("exercises", "*", "submit")) {
    const u = needAuth(); const { topic, progress } = unlocked(db, u._id, seg[1]);
    const total = topic.drills.length, testsPassed = Math.max(0, Math.min(total, Number(body.testsPassed) || 0));
    const passed = body.passed === true && testsPassed === total;
    const already = db.attempts.some((a) => a.userId === u._id && a.slug === topic.slug && a.passed);
    db.attempts.push({ userId: u._id, slug: topic.slug, passed, testsPassed, testsTotal: total, at: Date.now() });
    if (passed && progress) progress.exercisePassed = true;
    const r = award(db, u, passed && !already ? 50 : 0, R(`Practice: ${topic.title.en}`, `مشق: ${topic.title.ur}`, `تمرين: ${topic.title.en}`));
    return done({ ...r, passed, firstPass: passed && !already, newCertificates: passed ? issueEarned(db, u) : [] });
  }
  if (method === "GET" && S("flashcards", "due")) {
    const u = needAuth();
    const mine = db.cards.filter((c) => c.userId === u._id);
    const due = mine.filter((c) => c.dueDate <= Date.now()).sort((a, b) => a.dueDate - b.dueDate).slice(0, 20);
    return clone({ deckSize: mine.length, due: due.map((c) => { const [slug, i] = c.cardId.split(":"); const t = getTopic(slug); const card = t?.cards[Number(i)];
      return card ? { id: c._id, ...card, slug, topicTitle: t.title, repetitions: c.repetitions, intervalDays: c.intervalDays } : null; }).filter(Boolean) });
  }
  if (method === "POST" && S("flashcards", "*", "review")) {
    const u = needAuth(); const card = db.cards.find((c) => c._id === seg[1] && c.userId === u._id);
    if (!card) fail(404, "Card not found.");
    if (!(body.rating in QUALITY)) fail(400, "rating must be again, hard, good or easy.");
    const wasDue = card.dueDate <= Date.now() + 60000;
    Object.assign(card, review(card, body.rating));
    u.reviews = (u.reviews || 0) + 1;
    const r = award(db, u, wasDue ? 5 : 0, R("Flashcard review", "فلیش کارڈ کی دہرائی", "مراجعة بطاقة"));
    return done({ ...r, card: { id: card._id, easeFactor: card.easeFactor, intervalDays: card.intervalDays, repetitions: card.repetitions, dueDate: card.dueDate } });
  }

  if (method === "POST" && S("tutor", "chat")) {
    const u = needAuth(); const { topic } = unlocked(db, u._id, body.slug);
    str(body.message, { min: 1, max: 500, name: "Question" });
    const c = (body.conceptId && topic.concepts.find((x) => x.id === body.conceptId)) || topic.concepts[0];
    u.questionsAsked = (u.questionsAsked || 0) + 1;
    const r = award(db, u, 0, R("Asked the teacher", "استاد سے سوال"));
    const reply = lang(body) === "ur"
      ? `اچھا سوال! اصل بات یہ ہے: ${c.points.map((p) => p.ur).join("، اور ")}۔ مثال: ${c.example.ar} (${c.example.translit}) — ${c.example.mean.ur}۔ اب اپنے الفاظ میں بتائیں؟\n\n(ڈیمو: اصل سرور پر Gemini کے ساتھ استاد آپ کے سوال کا براہِ راست جواب دیتے ہیں۔)`
      : `Good question! The key idea: ${c.points.map((p) => p.en).join(", and ")}. Example: ${c.example.ar} (${c.example.translit}) — "${c.example.mean.en}". Can you say it back in your own words?\n\n(Demo: on the real server with a Gemini key, the teacher answers your exact question.)`;
    return done({ reply, source: "offline", newBadges: r.newBadges });
  }
  if (method === "POST" && S("tutor", "explain")) { needAuth(); return { text: null, source: "offline" }; }
  if (method === "POST" && S("tutor", "hint")) {
    const u = needAuth(); const { topic } = unlocked(db, u._id, body.slug);
    return { text: topic.hints[Math.max(0, Number(body.attempt) || 0) % topic.hints.length][lang(body)], source: "offline" };
  }
  if (method === "POST" && S("tutor", "check")) {
    const u = needAuth(); unlocked(db, u._id, body.slug);
    return offlineCheck(str(body.text, { min: 1, max: 400, name: "Your writing" }), lang(body));
  }
  if (method === "POST" && S("tutor", "speak")) fail(503, "Natural voice is off in the demo.");
  if (method === "POST" && S("tutor", "pronounce")) fail(503, "Pronunciation feedback needs the AI on the real server.");

  if (method === "GET" && S("trace")) return { traced: needAuth().traced || {}, good: TRACE_GOOD };
  if (method === "POST" && S("trace")) {
    const u = needAuth();
    const letter = String(body.letter || "");
    if (![..."ابتثجحخدذرزسشصضطظعغفقكلمنهوي"].includes(letter)) fail(400, "Unknown letter.");
    const score = Math.max(0, Math.min(100, Math.round(Number(body.score) || 0)));
    u.traced = { ...(u.traced || {}) }; const prev = u.traced[letter] || 0;
    if (score > prev) u.traced[letter] = score;
    const r = award(db, u, prev < TRACE_GOOD && score >= TRACE_GOOD ? 3 : 0, R(`Traced the letter ${letter}`, `حرف ${letter} لکھا`, `كتبت الحرف ${letter}`));
    return done({ ...r, traced: u.traced, best: u.traced[letter] || 0, good: TRACE_GOOD });
  }
  if (method === "GET" && S("certificates")) {
    const u = needAuth(); issueEarned(db, u);
    const mine = (db.certificates || []).filter((c) => c.userId === u._id);
    return done({ units: unitProgress(db, u._id).map((up) => { const c = mine.find((x) => x.unit === up.unit); return { ...up, certificate: c ? publicCert(c) : null }; }) });
  }
  if (method === "GET" && S("certificates", "*")) {
    const c = (db.certificates || []).find((x) => x.code === decodeURIComponent(seg[1]).toUpperCase());
    if (!c) fail(404, "No certificate with this code. Check it and try again.");
    return clone({ valid: true, ...publicCert(c) });
  }

  if (method === "GET" && S("stats")) {
    const u = needAuth(), st = statuses(db, u._id);
    const days = Array.from({ length: 14 }, (_, k) => { const d = today(Date.now() - (13 - k) * DAY);
      return { date: d, xp: db.activity.filter((a) => a.userId === u._id && a.date === d).reduce((s, a) => s + a.xp, 0) }; });
    const topics = LESSONS.map((t) => ({ slug: t.slug, title: t.title, emoji: t.emoji, unit: t.unit, status: st.get(t.slug).status, placed: !!st.get(t.slug).progress?.placed, masteryScore: st.get(t.slug).progress?.masteryScore || 0 }));
    return clone({
      user: publicUser(u), xpHistory: days, topics, mastered: topics.filter((t) => t.status === "mastered").length,
      exercisesPassed: db.progress.filter((x) => x.userId === u._id && x.exercisePassed).length,
      dueCards: db.cards.filter((c) => c.userId === u._id && c.dueDate <= Date.now()).length,
      deckSize: db.cards.filter((c) => c.userId === u._id).length, reviews: u.reviews || 0, activeToday: u.streak?.lastActiveDate === today(),
      traced: Object.values(u.traced || {}).filter((v) => v >= TRACE_GOOD).length, certificates: (db.certificates || []).filter((c) => c.userId === u._id).length,
      badges: Object.entries(BADGES).map(([code, b]) => ({ code, ...b, earned: (u.badges || []).includes(code) })),
      recent: db.activity.filter((a) => a.userId === u._id).sort((a, b) => b.at - a.at).slice(0, 8).map((a) => ({ reason: a.reason, xp: a.xp, at: a.at })),
    });
  }
  if (method === "GET" && S("leaderboard")) {
    const u = needAuth();
    const ranked = db.users.slice().sort((a, b) => (b.xp || 0) - (a.xp || 0));
    return { top: ranked.slice(0, 10).map((x, i) => ({ rank: i + 1, name: x.name, xp: x.xp || 0, level: levelInfo(x.xp || 0).level, avatarUrl: null, isMe: x._id === u._id })),
      me: { rank: ranked.findIndex((x) => x._id === u._id) + 1, xp: u.xp || 0 } };
  }
  void query;
  fail(404, "Not found.");
}

export function resetDemo() { try { localStorage.removeItem(KEY); } catch { memDb = null; } }
