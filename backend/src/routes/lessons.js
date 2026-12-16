const router = require("express").Router();
const { store } = require("../store");
const { ah, HttpError, requireAuth } = require("../middleware");
const { LESSONS, getTopic } = require("../services/content");
const { award, R, BADGES, levelInfo } = require("../services/gamification");
const PLACEMENT = require("../data/placement");
const events = require("../services/events");
const { M } = require("../services/messages");
const course = require("../services/course");
const certificates = require("../services/certificates");

// Mastery gating (services/course.js): Unit 1 in order; after Al-Fatiha, Units 2 and 3 both open.
async function topicStatuses(userId) {
  return course.statusesFrom(await store.db.progress.find({ userId }));
}

async function requireUnlocked(userId, slug) {
  const topic = getTopic(slug);
  if (!topic) throw new HttpError(404, "Topic not found.");
  const st = (await topicStatuses(userId)).get(slug);
  if (st.status === "locked") throw new HttpError(403, course.PREREQ[slug] === "fatiha" ? "Finish Unit 1 (up to Al-Fatiha) to unlock this unit." : "Master the previous topic first to unlock this one.");
  return { topic, ...st };
}

router.get("/", requireAuth, ah(async (req, res) => {
  const statuses = await topicStatuses(req.user._id);
  res.json(LESSONS.map((t) => {
    const s = statuses.get(t.slug);
    return {
      slug: t.slug, order: t.order, title: t.title, emoji: t.emoji, summary: t.summary,
      concepts: t.concepts.map((c) => c.name), status: s.status,
      masteryScore: s.progress?.masteryScore || 0, perfect: !!s.progress?.perfect,
      exercisePassed: !!s.progress?.exercisePassed, placed: !!s.progress?.placed, unit: t.unit,
    };
  }));
}));

// The teacher's memory: the concepts a student found tricky, newest first (max 6).
const MAX_WEAK = 6;

function pickRecap(user, currentSlug) {
  const spots = user.weakSpots || [];
  return spots.find((w) => w.slug !== currentSlug) || spots.find((w) => w.slug === currentSlug) || null;
}


/* ---------- Placement test ----------
   One question per topic. Choices are shuffled per learner with a stable seed, so the server can check
   answers without storing anything and the correct answer is never always in the same position. */
function seeded(seed) { let h = 2166136261; for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
function orderFor(userId, i, n) {
  const rnd = seeded(`${userId}:${i}`); const idx = [...Array(n).keys()];
  for (let k = n - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [idx[k], idx[j]] = [idx[j], idx[k]]; }
  return idx; // idx[position] = original choice index
}

router.get("/placement/test", requireAuth, ah(async (req, res) => {
  res.json({
    done: !!req.user.placement?.done, result: req.user.placement || null,
    questions: PLACEMENT.map((q, i) => {
      const order = orderFor(req.user._id, i, q.choices.length);
      const topic = getTopic(q.topic);
      return { i, topic: { slug: topic.slug, title: topic.title, unit: topic.unit }, prompt: q.prompt, ar: q.ar || null, choices: order.map((o) => q.choices[o]) };
    }),
  });
}));

router.post("/placement/test", requireAuth, ah(async (req, res) => {
  const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
  if (answers.length !== PLACEMENT.length) throw new HttpError(400, `Send ${PLACEMENT.length} answers (use -1 for "I don't know").`);
  const correct = PLACEMENT.map((q, i) => { const a = Number(answers[i]); const order = orderFor(req.user._id, i, q.choices.length); return a >= 0 && order[a] === q.answer; });
  // Unit 1 up to the first miss; Units 2 and 3 only if all of Unit 1 is known (services/course.js).
  const { testedOut, start } = course.placementResult(Object.fromEntries(PLACEMENT.map((q, i) => [q.topic, correct[i]])));
  const score = correct.filter(Boolean).length;
  for (const t of testedOut) {
    const p = await store.db.progress.findOne({ userId: req.user._id, slug: t.slug });
    if (p?.status === "mastered") continue; // never downgrade real progress
    await store.db.progress.upsert({ userId: req.user._id, slug: t.slug }, { status: "mastered", placed: true, masteryScore: 80, perfect: false, completions: 0, exercisePassed: false, firstCompletedAt: Date.now() });
    for (let i = 0; i < t.cards.length; i++) { // their flashcards still go into the review deck
      const cardId = `${t.slug}:${i}`;
      if (!(await store.db.cards.findOne({ userId: req.user._id, cardId }))) await store.db.cards.insert({ userId: req.user._id, cardId, slug: t.slug, easeFactor: 2.5, intervalDays: 0, repetitions: 0, dueDate: Date.now() });
    }
  }
  const firstTime = !req.user.placement?.done;
  const placement = { done: true, score, total: PLACEMENT.length, startSlug: start.slug, testedOut: testedOut.length, at: Date.now() };
  const result = await award(req.user._id, firstTime ? 30 : 0, R("Placement test", "جانچ ٹیسٹ", "اختبار تحديد المستوى"), { placement });
  const user = await store.db.users.findOne({ _id: req.user._id });
  events.emit("placement.completed", { user: events.userData(user), score, total: PLACEMENT.length, start: { slug: start.slug, title: start.title }, testedOut: testedOut.length });
  res.json({ ...result, placement, correct, start: { slug: start.slug, title: start.title, order: start.order } });
}));

router.get("/:slug", requireAuth, ah(async (req, res) => {
  const { topic, status } = await requireUnlocked(req.user._id, req.params.slug);
  const idx = LESSONS.findIndex((t) => t.slug === topic.slug);
  const masteredCount = await store.db.progress.count({ userId: req.user._id, status: "mastered" });
  res.json({
    ...topic, status, next: LESSONS[idx + 1]?.slug || null,
    learner: { firstName: req.user.name.split(" ")[0], returning: masteredCount > 0, streak: req.user.streak?.count || 0 },
    recap: pickRecap(req.user, topic.slug),
  });
}));

router.post("/:slug/complete", requireAuth, ah(async (req, res) => {
  const { topic, progress } = await requireUnlocked(req.user._id, req.params.slug);
  const total = topic.concepts.length;
  const firstTry = Math.max(0, Math.min(total, Number(req.body.firstTry) || 0));
  const profile = ["fast", "steady", "support"].includes(req.body.profile) ? req.body.profile : "steady";
  const masteryScore = Math.round(60 + (40 * firstTry) / total);
  const perfect = firstTry === total;
  const firstTime = progress?.status !== "mastered";

  await store.db.progress.upsert({ userId: req.user._id, slug: topic.slug }, {
    status: "mastered",
    masteryScore: Math.max(masteryScore, progress?.masteryScore || 0),
    perfect: perfect || !!progress?.perfect,
    profile, completions: (progress?.completions || 0) + 1,
    firstCompletedAt: progress?.firstCompletedAt || Date.now(), lastCompletedAt: Date.now(),
    exercisePassed: !!progress?.exercisePassed, placed: false,
  });

  // Add this topic's flashcards to the student's review deck.
  for (let i = 0; i < topic.cards.length; i++) {
    const cardId = `${topic.slug}:${i}`;
    const exists = await store.db.cards.findOne({ userId: req.user._id, cardId });
    if (!exists) await store.db.cards.insert({ userId: req.user._id, cardId, slug: topic.slug, easeFactor: 2.5, intervalDays: 0, repetitions: 0, dueDate: Date.now() });
  }

  // Update the student's weak spots: drop the one just recapped, add concepts they struggled with today.
  const struggled = Array.isArray(req.body.struggled) ? req.body.struggled.map(String) : [];
  let weak = (req.user.weakSpots || []).filter((w) => `${w.slug}:${w.conceptId}` !== String(req.body.recapped || ""));
  for (const c of topic.concepts.filter((c) => struggled.includes(c.id))) {
    weak = weak.filter((w) => !(w.slug === topic.slug && w.conceptId === c.id));
    weak.unshift({ slug: topic.slug, topicTitle: topic.title, conceptId: c.id, name: c.name, point: c.points[0], ar: c.ar, at: Date.now() });
  }
  // Concepts answered right first time today are no longer weak.
  const solid = topic.concepts.filter((c) => !struggled.includes(c.id)).map((c) => c.id);
  weak = weak.filter((w) => !(w.slug === topic.slug && solid.includes(w.conceptId))).slice(0, MAX_WEAK);
  await store.db.users.update({ _id: req.user._id }, { weakSpots: weak });

  const bugBonus = req.body.bugCaught === true && firstTime ? 15 : 0;
  const xp = (firstTime ? 100 + 20 * firstTry : 20) + bugBonus;
  const levelBefore = levelInfo(req.user.xp || 0).level;
  const result = await award(req.user._id, xp, firstTime
    ? R(`Mastered ${topic.title.en}`, `مکمل کیا: ${topic.title.ur}`, `أتقنت: ${topic.title.en}`)
    : R(`Reviewed ${topic.title.en}`, `دہرایا: ${topic.title.ur}`, `راجعت: ${topic.title.en}`));
  const idx = LESSONS.findIndex((t) => t.slug === topic.slug);
  const masteredNow = await store.db.progress.count({ userId: req.user._id, status: "mastered" });
  const user = await store.db.users.findOne({ _id: req.user._id });
  const ud = events.userData(user);
  const courseComplete = firstTime && masteredNow === LESSONS.length, levelUp = result.level > levelBefore;
  // One WhatsApp message for the biggest milestone (course > level > badge), if any.
  const milestone = courseComplete ? M.milestone(ud, "course") : levelUp ? M.milestone(ud, "level", { level: result.level })
    : result.newBadges[0] ? M.milestone(ud, "badge", { badge: result.newBadges[0].name, icon: result.newBadges[0].icon }) : null;
  events.emit("lesson.completed", {
    user: ud, wa: events.wa(ud, milestone), topic: { slug: topic.slug, title: topic.title, order: topic.order }, firstTime,
    xpGained: result.xpGained, xp: result.xp, level: result.level, levelUp,
    newBadges: result.newBadges.map((b) => ({ code: b.code, icon: b.icon, name: b.name })),
    courseComplete, mastered: masteredNow, total: LESSONS.length,
    next: LESSONS[idx + 1] ? { slug: LESSONS[idx + 1].slug, title: LESSONS[idx + 1].title } : null,
  });
  const newCertificates = await certificates.issueEarned(user);
  res.json({ ...result, masteryScore, perfect, bugBonus, weakSpots: weak.length, nextUnlocked: LESSONS[idx + 1]?.slug || null, newCertificates });
}));

module.exports = { router, topicStatuses, requireUnlocked };
