// Profile and settings, avatar, dashboard stats, leaderboard, and the admin hooks n8n calls for WhatsApp messages.
const router = require("express").Router();
const multer = require("multer");
const config = require("../config");
const { store } = require("../store");
const { ah, HttpError, requireAuth, str } = require("../middleware");
const { publicUser } = require("./auth");
const { topicStatuses } = require("./lessons");
const { LESSONS } = require("../services/content");
const { BADGES, today, yesterday, levelInfo, TRACE_GOOD } = require("../services/gamification");
const events = require("../services/events");
const { readPrefs } = require("../services/prefs");
const { M } = require("../services/messages");
const cloud = require("../services/cloudinary");
const mailer = require("../services/mailer");
const quiz = require("../services/quiz");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(/^image\/(png|jpe?g|webp|gif)$/.test(file.mimetype) ? null : new HttpError(400, "Please upload a PNG, JPG, WEBP or GIF image."), true),
});

router.get("/me", requireAuth, ah(async (req, res) => res.json(publicUser(req.user))));

router.patch("/me", requireAuth, ah(async (req, res) => {
  const patch = readPrefs(req.body);
  if (req.body.name !== undefined) patch.name = str(req.body.name, { min: 2, max: 60, name: "Name" });
  const phone = patch.phone !== undefined ? patch.phone : req.user.phone;
  const optIn = patch.whatsappOptIn !== undefined ? patch.whatsappOptIn : !!req.user.whatsappOptIn;
  if (optIn && !phone) throw new HttpError(400, "Add your WhatsApp number to get WhatsApp reminders.");
  if (patch.phone && patch.phone !== req.user.phone && (await store.db.users.findOne({ phone: patch.phone }))) throw new HttpError(409, "This WhatsApp number is already linked to another account.");
  const user = await store.db.users.update({ _id: req.user._id }, patch);
  // Turning WhatsApp on (or changing the number while on) triggers the welcome message in n8n.
  if (optIn && (!req.user.whatsappOptIn || phone !== req.user.phone)) {
    const ud = events.userData(user);
    events.emit("whatsapp.opted_in", { ...ud, wa: events.wa(ud, M.welcome(ud, config.appUrl)) });
  }
  res.json(publicUser(user));
}));

router.post("/me/avatar", requireAuth, (req, res, next) => upload.single("avatar")(req, res, (err) => {
  if (err) return next(err.status ? err : new HttpError(400, err.code === "LIMIT_FILE_SIZE" ? "Image must be under 2 MB." : err.message));
  next();
}), ah(async (req, res) => {
  if (!req.file) throw new HttpError(400, "No image received.");
  const avatarUrl = await cloud.uploadAvatar(req.file.buffer, req.user._id);
  const user = await store.db.users.update({ _id: req.user._id }, { avatarUrl });
  res.json(publicUser(user));
}));

router.get("/stats", requireAuth, ah(async (req, res) => {
  const uid = req.user._id;
  const since = new Date(Date.now() - 13 * 86400000).toISOString().slice(0, 10);
  const activity = await store.db.activity.find({ userId: uid, date: { $gte: since } });
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    days.push({ date: d, xp: activity.filter((a) => a.date === d).reduce((s, a) => s + a.xp, 0) });
  }
  const statuses = await topicStatuses(uid);
  const topics = LESSONS.map((t) => ({ slug: t.slug, title: t.title, emoji: t.emoji, unit: t.unit, status: statuses.get(t.slug).status, placed: !!statuses.get(t.slug).progress?.placed, masteryScore: statuses.get(t.slug).progress?.masteryScore || 0 }));
  const recent = (await store.db.activity.find({ userId: uid }, { sort: { at: -1 }, limit: 8 })).map((a) => ({ reason: a.reason, xp: a.xp, at: a.at }));
  res.json({
    user: publicUser(req.user),
    xpHistory: days,
    topics,
    mastered: topics.filter((t) => t.status === "mastered").length,
    exercisesPassed: await store.db.progress.count({ userId: uid, exercisePassed: true }),
    dueCards: await store.db.cards.count({ userId: uid, dueDate: { $lte: Date.now() } }),
    deckSize: await store.db.cards.count({ userId: uid }),
    reviews: req.user.reviews || 0,
    traced: Object.values(req.user.traced || {}).filter((v) => v >= TRACE_GOOD).length,
    certificates: await store.db.certificates.count({ userId: uid }),
    activeToday: req.user.streak?.lastActiveDate === today(),
    badges: Object.entries(BADGES).map(([code, b]) => ({ code, ...b, earned: (req.user.badges || []).includes(code) })),
    recent,
  });
}));

router.get("/leaderboard", requireAuth, ah(async (req, res) => {
  const top = await store.db.users.find({}, { sort: { xp: -1 }, limit: 10 });
  const myXp = req.user.xp || 0;
  const above = await store.db.users.count({ xp: { $gt: myXp } });
  res.json({
    top: top.map((u, i) => ({ rank: i + 1, name: u.name, xp: u.xp || 0, level: u.level || 1, avatarUrl: u.avatarUrl || null, isMe: u._id === req.user._id })),
    me: { rank: above + 1, xp: myXp },
  });
}));

// Call from a scheduler (e.g. cron-job.org) once a day: POST /api/admin/streak-reminders with header x-admin-key.
router.post("/admin/streak-reminders", ah(async (req, res) => {
  if (!config.adminKey || req.get("x-admin-key") !== config.adminKey) throw new HttpError(403, "Forbidden.");
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const users = (await store.db.users.find({})).filter((u) => u.streak?.lastActiveDate === yesterday && u.streak.count >= 2);
  let sent = 0;
  for (const u of users) {
    const mail = mailer.templates.streak(u);
    if ((await mailer.send({ to: u.email, name: u.name, subject: mail.subject, html: mail.html })).sent) sent++;
  }
  res.json({ candidates: users.length, sent });
}));

/* ---------- WhatsApp automations (called by n8n with x-admin-key) ----------
   The server writes each message in the student's language; n8n just sends them through WAHA. */
const isAdmin = (req) => config.adminKey && req.get("x-admin-key") === config.adminKey;

async function summary(u) {
  const statuses = await topicStatuses(u._id);
  const next = LESSONS.find((t) => statuses.get(t.slug).status === "available");
  const since = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
  const week = await store.db.activity.find({ userId: u._id, date: { $gte: since } });
  return { xp: u.xp || 0, level: levelInfo(u.xp || 0).level, streak: u.streak?.count || 0, weekXp: week.reduce((s, a) => s + a.xp, 0),
    mastered: [...statuses.values()].filter((s) => s.status === "mastered").length, total: LESSONS.length,
    next: next ? next.title : null, nextSlug: next ? next.slug : null };
}

// GET /api/admin/whatsapp/reminders?kind=streak|weekly → [{ chatId, phone, lang, text }]
router.get("/admin/whatsapp/reminders", ah(async (req, res) => {
  if (!isAdmin(req)) throw new HttpError(403, "Forbidden.");
  const kind = req.query.kind === "weekly" ? "weekly" : "streak";
  const users = (await store.db.users.find({ whatsappOptIn: true })).filter((u) => u.phone);
  const messages = [];
  for (const u of users) {
    const d = events.userData(u);
    if (kind === "streak") {
      // Active yesterday but not yet today: the streak breaks at midnight (UTC) unless they study.
      if (u.streak?.lastActiveDate === yesterday() && (u.streak.count || 0) >= 1) messages.push({ chatId: d.chatId, phone: u.phone, lang: d.uiLang, text: M.streak(d, config.appUrl, u.streak.count) });
    } else {
      const s = await summary(u);
      if (s.weekXp > 0 || s.mastered > 0) messages.push({ chatId: d.chatId, phone: u.phone, lang: d.uiLang, text: M.weekly(d, config.appUrl, s) });
    }
  }
  res.json({ kind, count: messages.length, messages });
}));

// GET /api/admin/whatsapp/quiz → today's quiz question for every opted-in student: [{ chatId, phone, lang, text }].
// Calling it twice on the same day returns the same question (it's stored), so a retry never sends a different one.
router.get("/admin/whatsapp/quiz", ah(async (req, res) => {
  if (!isAdmin(req)) throw new HttpError(403, "Forbidden.");
  const users = (await store.db.users.find({ whatsappOptIn: true })).filter((u) => u.phone);
  const messages = [];
  for (const u of users) {
    const d = events.userData(u);
    messages.push({ chatId: d.chatId, phone: u.phone, lang: d.uiLang, text: await quiz.ask(u, d.uiLang, "daily") });
  }
  res.json({ kind: "quiz", day: quiz.dayKey(), count: messages.length, messages });
}));

// The last few events sent to n8n — handy when setting up the workflows.
router.get("/admin/events", ah(async (req, res) => {
  if (!isAdmin(req)) throw new HttpError(403, "Forbidden.");
  res.json({ n8n: events.enabled(), recent: events.recent });
}));

module.exports = router;
module.exports.summary = summary;
