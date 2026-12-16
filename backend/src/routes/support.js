// Registration support: Chatwoot live-chat settings, Chatwoot identity validation, and a "can't sign up?" help form
// that reaches the team through n8n → Chatwoot (and a WhatsApp acknowledgement when a number is given),
// plus an email to SUPPORT_EMAIL when that is set.
const router = require("express").Router();
const crypto = require("crypto");
const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const config = require("../config");
const { store } = require("../store");
const { ah, HttpError, requireAuth, str } = require("../middleware");
const events = require("../services/events");
const { normalizePhone } = require("../services/phone");
const { M } = require("../services/messages");
const mailer = require("../services/mailer");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const chatwootOn = () => !!(config.chatwoot.baseUrl && config.chatwoot.websiteToken);

function publicSupportConfig() {
  return {
    chatwoot: chatwootOn() ? { enabled: true, baseUrl: config.chatwoot.baseUrl, websiteToken: config.chatwoot.websiteToken } : { enabled: false },
    whatsapp: config.whatsapp.number ? { enabled: true, number: config.whatsapp.number, link: `https://wa.me/${config.whatsapp.number}` } : { enabled: false },
    helpForm: true,
  };
}

router.get("/config", (req, res) => res.json(publicSupportConfig()));

// Chatwoot "identity validation": an HMAC of the user id proves to Chatwoot the chat really belongs to this student.
router.get("/identity", requireAuth, ah(async (req, res) => {
  const u = req.user;
  const identifier = String(u._id);
  res.json({
    identifier,
    identifier_hash: config.chatwoot.hmacToken ? crypto.createHmac("sha256", config.chatwoot.hmacToken).update(identifier).digest("hex") : null,
    name: u.name, email: u.email, phone_number: u.phone ? `+${u.phone}` : undefined,
    attributes: { uiLang: u.uiLang || "en", level: u.level || 1, xp: u.xp || 0, emailVerified: !!u.emailVerified },
  });
}));

// Limit by the contact given (many students share one IP behind mobile carriers), falling back to IP.
const helpLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false,
  keyGenerator: (req) => (typeof req.body?.contact === "string" && req.body.contact.trim() ? `c:${req.body.contact.trim().toLowerCase()}` : `ip:${ipKeyGenerator(req.ip)}`),
  message: { error: "You've sent a few requests already — our team will get back to you soon." } });

router.post("/registration", helpLimiter, ah(async (req, res) => {
  const name = str(req.body.name, { min: 2, max: 60, name: "Name" });
  const contact = str(req.body.contact, { min: 5, max: 120, name: "Email or WhatsApp number" });
  const message = str(req.body.message, { min: 5, max: 1000, name: "Message" });
  const lang = ["en", "ur", "ar"].includes(req.body.lang) ? req.body.lang : "en";
  let email = null, phone = null;
  if (EMAIL_RE.test(contact)) email = contact.toLowerCase();
  else {
    const p = normalizePhone(contact);
    if (!p || p.error) throw new HttpError(400, "Enter an email address or a WhatsApp number, e.g. 0300 1234567.");
    phone = p.phone;
  }
  const doc = await store.db.support.insert({ kind: "registration", name, email, phone, message, lang, status: "new", at: Date.now() });
  const chatId = phone ? `${phone}@c.us` : null;
  // The student asked for help, so a one-off WhatsApp acknowledgement is fine even without a reminders opt-in.
  events.emit("support.registration_help", { ticket: doc._id, name, email, phone, chatId, message, lang,
    wa: chatId ? { chatId, text: M.regHelpAck(lang) } : null });
  // Also email the team (SUPPORT_EMAIL) — works even without n8n / Chatwoot.
  if (config.supportEmail) {
    const mail = mailer.templates.supportRequest({ ticket: doc._id, name, email, phone, message, lang });
    mailer.send({ to: config.supportEmail, name: "Ustad AI support", subject: mail.subject, html: mail.html }).catch(() => {});
  }
  res.status(201).json({ ok: true, ticket: doc._id, whatsapp: !!phone && events.enabled() });
}));

module.exports = { router, publicSupportConfig };
