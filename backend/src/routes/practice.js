// Practice drills and spaced-repetition flashcards.
const router = require("express").Router();
const { store } = require("../store");
const { ah, HttpError, requireAuth } = require("../middleware");
const { getCard } = require("../services/content");
const { award, R, TRACE_GOOD } = require("../services/gamification");
const certificates = require("../services/certificates");
const srs = require("../services/srs");
const { requireUnlocked } = require("./lessons");

// Drills (choose / build-the-word) are checked in the browser; the server records the attempt
// and awards XP once per topic. The path keeps its old name so existing clients keep working.
router.post("/exercises/:slug/submit", requireAuth, ah(async (req, res) => {
  const { topic, progress } = await requireUnlocked(req.user._id, req.params.slug);
  const testsTotal = topic.drills.length;
  const testsPassed = Math.max(0, Math.min(testsTotal, Number(req.body.testsPassed) || 0));
  const passed = req.body.passed === true && testsPassed === testsTotal;

  const alreadyPassed = await store.db.attempts.findOne({ userId: req.user._id, slug: topic.slug, passed: true });
  await store.db.attempts.insert({ userId: req.user._id, slug: topic.slug, passed, testsPassed, testsTotal, at: Date.now() });
  if (passed && progress) await store.db.progress.update({ userId: req.user._id, slug: topic.slug }, { exercisePassed: true });

  const xp = passed && !alreadyPassed ? 50 : 0;
  const result = await award(req.user._id, xp, R(`Practice: ${topic.title.en}`, `مشق: ${topic.title.ur}`, `تمرين: ${topic.title.en}`));
  // Passing the drills of a tested-out topic can complete a unit → certificate.
  const newCertificates = passed ? await certificates.issueEarned(await store.db.users.findOne({ _id: req.user._id })) : [];
  res.json({ ...result, passed, firstPass: passed && !alreadyPassed, newCertificates });
}));

router.get("/flashcards/due", requireAuth, ah(async (req, res) => {
  const now = Date.now();
  const due = await store.db.cards.find({ userId: req.user._id, dueDate: { $lte: now } }, { sort: { dueDate: 1 }, limit: 20 });
  const deckSize = await store.db.cards.count({ userId: req.user._id });
  res.json({
    deckSize,
    due: due.map((c) => ({ id: c._id, ...getCard(c.cardId), repetitions: c.repetitions, intervalDays: c.intervalDays })).filter((c) => c.front),
  });
}));

router.post("/flashcards/:id/review", requireAuth, ah(async (req, res) => {
  const card = await store.db.cards.findOne({ _id: req.params.id, userId: req.user._id });
  if (!card) throw new HttpError(404, "Card not found.");
  if (!(req.body.rating in srs.QUALITY)) throw new HttpError(400, "rating must be again, hard, good or easy.");
  const wasDue = card.dueDate <= Date.now() + 60 * 1000;
  const next = srs.review(card, req.body.rating);
  await store.db.cards.update({ _id: card._id }, next);
  const result = await award(req.user._id, wasDue ? 5 : 0, R("Flashcard review", "فلیش کارڈ کی دہرائی", "مراجعة بطاقة"), { reviews: (req.user.reviews || 0) + 1 });
  res.json({ ...result, card: { id: card._id, ...next } });
}));

/* ---------- letter tracing ----------
   The tracing pad scores itself in the browser (coverage of the letter shape, staying inside it, the dots).
   We keep each letter's best score; the first time a letter reaches 2 stars (70+) is worth 3 XP. */
const LETTERS = [..."ابتثجحخدذرزسشصضطظعغفقكلمنهوي"];

router.get("/trace", requireAuth, ah(async (req, res) => res.json({ traced: req.user.traced || {}, good: TRACE_GOOD })));

router.post("/trace", requireAuth, ah(async (req, res) => {
  const letter = String(req.body.letter || "");
  if (!LETTERS.includes(letter)) throw new HttpError(400, "Unknown letter.");
  const score = Math.max(0, Math.min(100, Math.round(Number(req.body.score) || 0)));
  const traced = { ...(req.user.traced || {}) };
  const prev = traced[letter] || 0;
  if (score > prev) traced[letter] = score;
  const xp = prev < TRACE_GOOD && score >= TRACE_GOOD ? 3 : 0;
  const result = await award(req.user._id, xp, R(`Traced the letter ${letter}`, `حرف ${letter} لکھا`, `كتبت الحرف ${letter}`), { traced });
  res.json({ ...result, traced, best: traced[letter] || 0, good: TRACE_GOOD });
}));

module.exports = router;
