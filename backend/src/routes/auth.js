const router = require("express").Router();
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const config = require("../config");
const { store } = require("../store");
const { ah, HttpError, requireAuth, str } = require("../middleware");
const mailer = require("../services/mailer");
const { levelInfo } = require("../services/gamification");
const events = require("../services/events");
const { readPrefs } = require("../services/prefs");
const { M } = require("../services/messages");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const sign = (user) => jwt.sign({ sub: user._id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

function publicUser(u) {
  return {
    id: u._id, name: u.name, email: u.email, emailVerified: !!u.emailVerified, avatarUrl: u.avatarUrl || null,
    xp: u.xp || 0, ...levelInfo(u.xp || 0), streak: u.streak || { count: 0, lastActiveDate: null },
    badges: u.badges || [], createdAt: u.createdAt,
    phone: u.phone || null, whatsappOptIn: !!u.whatsappOptIn,
    uiLang: u.uiLang || "en", explainLang: u.explainLang || "ur", teacher: u.teacher || "ustad",
    placement: u.placement || null,
  };
}

// Count attempts per account (email, or user once logged in), not per IP address. Behind a proxy
// like Vercel many students can share one IP, so an IP-based limit would lock everyone out at once.
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false,
  keyGenerator: (req) => {
    if (req.user) return `user:${req.user._id}`;
    if (typeof req.body?.email === "string" && req.body.email.trim()) return `email:${req.body.email.trim().toLowerCase()}`;
    if (typeof req.body?.token === "string" && req.body.token) return `token:${req.body.token.slice(0, 16)}`;
    return `ip:${ipKeyGenerator(req.ip)}`;
  },
  message: { error: "Too many attempts. Please wait a few minutes and try again." } });

// In development without Brevo we return the link so you can click it from the UI.
const devLink = (url) => (!config.isProd && !mailer.enabled() ? { devLink: url } : {});

router.post("/register", limiter, ah(async (req, res) => {
  const name = str(req.body.name, { min: 2, max: 60, name: "Name" });
  const email = str(req.body.email, { max: 120, name: "Email" }).toLowerCase();
  const password = str(req.body.password, { min: 8, max: 100, name: "Password" });
  if (!EMAIL_RE.test(email)) throw new HttpError(400, "Please enter a valid email address.");
  if (await store.db.users.findOne({ email })) throw new HttpError(409, "An account with this email already exists.");
  const prefs = readPrefs(req.body);
  if (prefs.whatsappOptIn && !prefs.phone) throw new HttpError(400, "Add your WhatsApp number to get WhatsApp reminders.");
  if (prefs.phone && (await store.db.users.findOne({ phone: prefs.phone }))) throw new HttpError(409, "This WhatsApp number is already linked to another account.");

  const verifyToken = crypto.randomBytes(24).toString("hex");
  const user = await store.db.users.insert({
    name, email, passwordHash: await bcrypt.hash(password, 10),
    emailVerified: false, verifyTokenHash: sha(verifyToken), avatarUrl: null,
    xp: 0, streak: { count: 0, lastActiveDate: null }, badges: [], reviews: 0, questionsAsked: 0,
    phone: null, whatsappOptIn: false, uiLang: "en", explainLang: "ur", teacher: "ustad", placement: null,
    ...prefs, createdAt: Date.now(),
  });
  const ud = events.userData(user);
  events.emit("user.registered", { ...ud, wa: events.wa(ud, M.welcome(ud, config.appUrl)) });
  const mail = mailer.templates.verify(user, verifyToken);
  await mailer.send({ to: email, name, subject: mail.subject, html: mail.html });
  res.status(201).json({ token: sign(user), user: publicUser(user), ...devLink(mail.url) });
}));

router.post("/login", limiter, ah(async (req, res) => {
  const email = str(req.body.email, { name: "Email" }).toLowerCase();
  const password = str(req.body.password, { name: "Password" });
  const user = await store.db.users.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(401, "Wrong email or password.");
  res.json({ token: sign(user), user: publicUser(user) });
}));

router.get("/verify/:token", ah(async (req, res) => {
  const user = await store.db.users.findOne({ verifyTokenHash: sha(req.params.token) });
  if (!user) throw new HttpError(400, "This verification link is invalid or was already used.");
  await store.db.users.update({ _id: user._id }, { emailVerified: true, verifyTokenHash: null });
  res.json({ ok: true });
}));

router.post("/resend", requireAuth, limiter, ah(async (req, res) => {
  if (req.user.emailVerified) return res.json({ ok: true });
  const verifyToken = crypto.randomBytes(24).toString("hex");
  await store.db.users.update({ _id: req.user._id }, { verifyTokenHash: sha(verifyToken) });
  const mail = mailer.templates.verify(req.user, verifyToken);
  await mailer.send({ to: req.user.email, name: req.user.name, subject: mail.subject, html: mail.html });
  res.json({ ok: true, ...devLink(mail.url) });
}));

router.post("/forgot", limiter, ah(async (req, res) => {
  const email = str(req.body.email, { name: "Email" }).toLowerCase();
  const user = await store.db.users.findOne({ email });
  let extra = {};
  if (user) {
    const token = crypto.randomBytes(24).toString("hex");
    await store.db.users.update({ _id: user._id }, { resetTokenHash: sha(token), resetExpires: Date.now() + 3600 * 1000 });
    const mail = mailer.templates.reset(user, token);
    await mailer.send({ to: user.email, name: user.name, subject: mail.subject, html: mail.html });
    extra = devLink(mail.url);
  }
  // Same answer whether or not the email exists, so accounts can't be discovered.
  res.json({ ok: true, message: "If that email has an account, a reset link is on its way.", ...extra });
}));

router.post("/reset", limiter, ah(async (req, res) => {
  const token = str(req.body.token, { name: "Token" });
  const password = str(req.body.password, { min: 8, max: 100, name: "Password" });
  const user = await store.db.users.findOne({ resetTokenHash: sha(token) });
  if (!user || !user.resetExpires || user.resetExpires < Date.now()) throw new HttpError(400, "This reset link is invalid or has expired.");
  await store.db.users.update({ _id: user._id }, { passwordHash: await bcrypt.hash(password, 10), resetTokenHash: null, resetExpires: null });
  res.json({ ok: true });
}));

module.exports = { router, publicUser };
