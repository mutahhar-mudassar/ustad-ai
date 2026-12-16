// WhatsApp quiz: one question a day (n8n calls GET /api/admin/whatsapp/quiz) plus "quiz" on demand.
// Questions come from topics the student has mastered: the lesson checks and the multiple-choice drills.
// The student replies 1, 2 or 3; the bot grades it here and awards XP (which also keeps the streak alive).
const crypto = require("crypto");
const { store } = require("../store");
const { LESSONS, getTopic } = require("./content");
const course = require("./course");
const { award, R } = require("./gamification");
const { M } = require("./messages");

const PKT = 5 * 3600 * 1000; // Pakistan has no daylight saving: UTC+5 all year
const dayKey = (t = Date.now()) => new Date(t + PKT).toISOString().slice(0, 10);
const MAX_PER_DAY = 6; // the daily one plus five on demand
const OPEN_FOR = 48 * 3600 * 1000;
const XP_RIGHT = 10, XP_TRY = 2;

function questionByKey(key) {
  const [slug, kind, i] = String(key).split(":");
  const t = getTopic(slug); if (!t) return null;
  if (kind === "c") { const c = t.concepts[Number(i)]; return c ? { prompt: c.q.prompt, choices: c.q.choices, answer: c.q.answer } : null; }
  const d = t.drills[Number(i)];
  return d && d.type === "choose" ? { prompt: d.prompt, choices: d.choices, answer: d.answer } : null;
}

// Questions whose answers are just numbers ("3", "1", "2") would clash with replying 1, 2 or 3 — leave those out.
const numeric = (c) => /^[\s\d\u0660-\u0669\u06F0-\u06F9]+$/.test(typeof c === "string" ? c : c.en);
const quizzable = (key) => { const q = questionByKey(key); return !!q && q.choices.length === 3 && !q.choices.some(numeric); };

function poolFor(statuses) {
  let topics = LESSONS.filter((t) => statuses.get(t.slug).status === "mastered");
  if (!topics.length) topics = [course.nextTopic(statuses) || LESSONS[0]];
  const keys = [];
  for (const t of topics) {
    t.concepts.forEach((_, i) => keys.push(`${t.slug}:c:${i}`));
    t.drills.forEach((d, i) => { if (d.type === "choose") keys.push(`${t.slug}:d:${i}`); });
  }
  return keys.filter(quizzable);
}

// Content is { en, ur } or a plain (Arabic / transliteration) string. Arabic-UI students read the English text.
const txt = (v, lang) => (typeof v === "string" ? v : v[lang === "ur" ? "ur" : "en"]);
function render(q, order, lang) {
  return { prompt: txt(q.prompt, lang), choices: order.map((o) => txt(q.choices[o], lang)) };
}

async function create(user, origin = "ondemand") {
  const day = dayKey();
  const today = await store.db.quizzes.find({ userId: user._id, day });
  if (origin === "daily") {
    const existing = today.find((q) => q.origin === "daily");
    if (existing) return { quiz: existing, q: questionByKey(existing.key) };
  } else if (today.length >= MAX_PER_DAY) return { limit: true };
  const statuses = course.statusesFrom(await store.db.progress.find({ userId: user._id }));
  const recent = (await store.db.quizzes.find({ userId: user._id }, { sort: { at: -1 }, limit: 12 })).map((q) => q.key);
  let pool = poolFor(statuses);
  if (!pool.length) pool = poolFor(new Map(LESSONS.map((t) => [t.slug, { status: "mastered" }])));
  const fresh = pool.filter((k) => !recent.includes(k));
  const key = (fresh.length ? fresh : pool)[crypto.randomInt((fresh.length ? fresh : pool).length)];
  const q = questionByKey(key);
  const order = [0, 1, 2];
  for (let i = order.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  // Older open questions are closed: only the newest one can be answered.
  for (const open of await store.db.quizzes.find({ userId: user._id, status: "sent" })) await store.db.quizzes.update({ _id: open._id }, { status: "expired" });
  const quiz = await store.db.quizzes.insert({ userId: user._id, day, origin, key, order, correct: order.indexOf(q.answer) + 1, status: "sent", at: Date.now() });
  return { quiz, q };
}

// The WhatsApp text for a new (or today's daily) quiz. lang: the student's language.
async function ask(user, lang, origin = "ondemand") {
  const r = await create(user, origin);
  if (r.limit) return M.quizLimit(lang);
  return M.quiz(lang, render(r.q, r.quiz.order, user.explainLang === "en" ? "en" : lang), origin === "daily");
}

async function answer(user, digit, lang) {
  const [open] = await store.db.quizzes.find({ userId: user._id, status: "sent" }, { sort: { at: -1 }, limit: 1 });
  if (!open || Date.now() - open.at > OPEN_FOR) return { text: M.quizNone(lang), graded: false };
  const q = questionByKey(open.key);
  const right = digit === open.correct;
  await store.db.quizzes.update({ _id: open._id }, { status: "answered", answer: digit, right, answeredAt: Date.now() });
  const xp = right ? XP_RIGHT : XP_TRY;
  const result = await award(user._id, xp, right ? R("WhatsApp quiz ✓", "واٹس ایپ کوئز ✓", "اختبار واتساب ✓") : R("WhatsApp quiz", "واٹس ایپ کوئز", "اختبار واتساب"));
  if (right) return { text: M.quizRight(lang, xp, result.streak.count), graded: true, right, result };
  const shown = render(q, open.order, user.explainLang === "en" ? "en" : lang);
  return { text: M.quizWrong(lang, open.correct, shown.choices[open.correct - 1], xp), graded: true, right, result };
}

module.exports = { ask, answer, create, dayKey, questionByKey, poolFor, MAX_PER_DAY };
