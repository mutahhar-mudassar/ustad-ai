// WhatsApp "Ask Ustad" bot. n8n receives each incoming WhatsApp message from WAHA and POSTs it here
// with header x-bot-key; we answer with the text n8n should send back (or reply: null to stay quiet).
// Commands work in English, Urdu, Arabic and Roman Urdu; "1"/"2"/"3" answers the open quiz question;
// anything else gets an AI answer (when Gemini is on).
const router = require("express").Router();
const { rateLimit } = require("express-rate-limit");
const config = require("../config");
const { store } = require("../store");
const { ah, HttpError } = require("../middleware");
const { LESSONS } = require("../services/content");
const gemini = require("../services/gemini");
const events = require("../services/events");
const { M, detectCommand, detectLang, quizDigit } = require("../services/messages");
const quiz = require("../services/quiz");
const { summary } = require("./me");
const { persona } = require("./tutor");

const requireBotKey = (req, res, next) => {
  if (!config.whatsapp.botKey || req.get("x-bot-key") !== config.whatsapp.botKey) return next(new HttpError(403, "Forbidden."));
  next();
};

// Accept "923001234567@c.us", "923001234567@s.whatsapp.net" or "+92 300 1234567".
function phoneFrom(body) {
  const raw = String(body.chatId || body.from || body.phone || "");
  if (/@g\.us$/.test(raw) || /@newsletter$/.test(raw) || raw === "status@broadcast") return { group: true };
  const digits = raw.split("@")[0].replace(/\D/g, "");
  return digits.length >= 10 ? { phone: digits } : {};
}

const perPhone = rateLimit({ windowMs: 10 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false,
  keyGenerator: (req) => `wa:${phoneFrom(req.body).phone || "unknown"}`,
  handler: (req, res) => res.json({ reply: null, reason: "rate-limited" }) });

// One word per day from all the course flashcards, the same for everyone.
function wordOfDay(now = Date.now()) {
  const all = LESSONS.flatMap((t) => t.cards);
  return all[Math.floor(now / 86400000) % all.length];
}

router.post("/whatsapp", requireBotKey, perPhone, ah(async (req, res) => {
  if (req.body.fromMe === true) return res.json({ reply: null, reason: "own message" });
  const { phone, group } = phoneFrom(req.body);
  if (group) return res.json({ reply: null, reason: "group chat" });
  if (!phone) throw new HttpError(400, "chatId or phone is required.");
  const text = String(req.body.text ?? req.body.body ?? "").slice(0, 1000).trim();
  const user = await store.db.users.findOne({ phone });
  const lang = user?.uiLang && !text ? user.uiLang : detectLang(text, user?.uiLang || "ur");
  const cmd = detectCommand(text) || (text ? null : "menu");
  const out = (reply, extra = {}) => res.json({ reply, lang, command: cmd || "ai", linked: !!user, ...extra });

  if (cmd === "word") return out(M.word(lang, wordOfDay()));
  if (cmd === "help") {
    events.emit("support.whatsapp_handoff", { phone, chatId: `${phone}@c.us`, name: user?.name || req.body.name || null, linked: !!user, text });
    return out(M.handoff(lang), { handoff: true });
  }
  if (!user) return out(cmd === "menu" || !gemini.enabled() ? M.unknown(lang, config.appUrl) : await aiAnswer(text, lang, "ustad", null) || M.unknown(lang, config.appUrl));

  const digit = quizDigit(text);
  if (digit) { const r = await quiz.answer(user, digit, lang); return out(r.text, { quiz: r.graded ? (r.right ? "right" : "wrong") : "none" }); }
  if (cmd === "quiz") return out(await quiz.ask(user, lang, "ondemand"), { quiz: "asked" });
  if (cmd === "menu") return out(M.menu(lang));
  if (cmd === "progress") return out(M.progress(lang, await summary(user), config.appUrl));
  if (cmd === "lesson") return out(M.lesson(lang, await summary(user), config.appUrl));
  if (cmd === "stop") { await store.db.users.update({ _id: user._id }, { whatsappOptIn: false }); return out(M.stopped(lang)); }
  if (cmd === "start") { await store.db.users.update({ _id: user._id }, { whatsappOptIn: true }); return out(M.started(lang)); }

  const ai = await aiAnswer(text, lang, user.teacher || "ustad", user);
  return out(ai || M.menu(lang));
}));

async function aiAnswer(text, lang, teacher, user) {
  if (!gemini.enabled() || !text) return null;
  try {
    const explain = lang === "ar" ? "en" : lang;
    const reply = await gemini.generate({
      system: `${persona(teacher, explain)}\nYou are replying on WhatsApp${user ? ` to ${user.name.split(" ")[0]}` : ""}. Keep it under 70 words. WhatsApp formatting only (*bold*), no markdown headings.`,
      messages: [{ role: "user", text }], maxTokens: 260,
    });
    return reply.trim();
  } catch (err) {
    if (err.code !== "NO_KEY") console.error("[bot]", err.message);
    return null;
  }
}

module.exports = router;
module.exports.wordOfDay = wordOfDay;
