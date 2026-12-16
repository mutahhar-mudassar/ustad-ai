// The teacher's AI brain (Ustad / Ustadha): chat, fresh explanations, drill hints, a writing checker and the
// natural voice — all via Gemini, with offline fallbacks so lessons still work without an API key.
const router = require("express").Router();
const { rateLimit } = require("express-rate-limit");
const config = require("../config");
const { ah, HttpError, requireAuth, str } = require("../middleware");
const { getConcept } = require("../services/content");
const gemini = require("../services/gemini");
const { award, R } = require("../services/gamification");
const { requireUnlocked } = require("./lessons");

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false,
  keyGenerator: (req) => req.user._id,
  message: { error: "Your teacher needs a short breather — try again in a few minutes. / استاد کو تھوڑا آرام چاہیے — چند منٹ بعد کوشش کریں۔" },
});

const langOf = (req) => (["en", "ur"].includes(req.body.lang) ? req.body.lang : req.user.explainLang || "ur");
const teacherOf = (req) => (req.body.teacher === "ustadha" || (!req.body.teacher && req.user.teacher === "ustadha") ? "ustadha" : "ustad");

function persona(teacher, lang) {
  const who = teacher === "ustadha" ? "Ustadha, a warm, patient female" : "Ustad, a warm, patient male";
  return `You are ${who} Arabic teacher on Ustad AI, teaching Pakistani students.
Course: Unit 1 Quranic reading (the 28 letters, joining, harakat, sukoon, shadda, tanween, madd, Surah Al-Fatiha with meaning); Unit 2 short surahs with meaning (Al-Kawthar, Al-Ikhlas, Al-Falaq, An-Nas) and tajweed basics (qalqala, ghunnah, ikhfa); Unit 3 Modern Standard Arabic basics (greetings, pronouns, هٰذَا/هٰذِهِ, simple sentences, feminine ة, numbers 1–10).
Rules:
- ${lang === "ur" ? `Reply in simple everyday Pakistani Urdu, in Urdu script. When you refer to yourself, use ${teacher === "ustadha" ? "feminine verb forms (e.g. بتاتی ہوں)" : "masculine verb forms (e.g. بتاتا ہوں)"}.` : "Reply in simple, friendly English."}
- Write every Arabic word in Arabic script WITH full harakat, and give a short transliteration in brackets the first time.
- Connect Arabic to what Pakistani students know: shared letters, zabar/zer/pesh, Urdu words of Arabic origin. Point out where Arabic pronunciation differs from Urdu (ث ذ ح ع ص ض ط ظ ق).
- Quote the Quran exactly or not at all. For fiqh rulings, tafsir disagreements or fatwas, give a short neutral answer and suggest asking a qualified scholar.
- Guide with questions and small examples; don't simply hand over answers to drills.
- Keep replies short: 2–4 sentences, plain text, no markdown headings.`;
}

function profileNote(profile) {
  if (profile === "fast") return "This student is learning fast: be concise and add one deeper insight.";
  if (profile === "support") return "This student is struggling: use a simple everyday analogy, short sentences and extra encouragement.";
  return "This student is progressing steadily.";
}

function topicContext(topic, concept) {
  return `Current topic: ${topic.title.en}.` + (concept ? ` Current concept: ${concept.name.en} (${concept.ar}) — key points: ${concept.points.map((p) => p.en).join("; ")}.` : "");
}

router.use(requireAuth);

router.post("/chat", limiter, ah(async (req, res) => {
  const message = str(req.body.message, { min: 1, max: 500, name: "Question" });
  const { topic } = await requireUnlocked(req.user._id, req.body.slug);
  const concept = req.body.conceptId ? getConcept(topic.slug, req.body.conceptId) : null;
  const lang = langOf(req), teacher = teacherOf(req);
  const history = Array.isArray(req.body.history) ? req.body.history.slice(-6) : [];
  const messages = [
    ...history.filter((m) => m && typeof m.text === "string").map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", text: m.text.slice(0, 800) })),
    { role: "user", text: message },
  ];
  let reply, source = "gemini";
  try {
    reply = await gemini.generate({ system: `${persona(teacher, lang)}\n${topicContext(topic, concept)}\n${profileNote(req.body.profile)}`, messages, maxTokens: 350 });
  } catch (err) {
    if (err.code !== "NO_KEY") console.error("[tutor/chat]", err.message, err.detail || "");
    source = "offline";
    const c = concept || topic.concepts[0];
    reply = lang === "ur"
      ? `اچھا سوال! اصل بات یہ ہے: ${c.points.map((p) => p.ur).join("، اور ")}۔ مثال دیکھیں: ${c.example.ar} (${c.example.translit}) — ${c.example.mean.ur}۔ اب اپنے الفاظ میں بتائیں کہ آپ نے کیا سمجھا؟`
      : `Good question! The key idea: ${c.points.map((p) => p.en).join(", and ")}. Look at this example: ${c.example.ar} (${c.example.translit}) — "${c.example.mean.en}". Can you explain it back in your own words?`;
  }
  const result = await award(req.user._id, 0, R("Asked the teacher", "استاد سے سوال"), { questionsAsked: (req.user.questionsAsked || 0) + 1 });
  res.json({ reply, source, newBadges: result.newBadges });
}));

// A brand-new explanation of the current concept, in the learner's explanation language.
router.post("/explain", limiter, ah(async (req, res) => {
  const { topic } = await requireUnlocked(req.user._id, req.body.slug);
  const concept = getConcept(topic.slug, req.body.conceptId);
  if (!concept) throw new HttpError(404, "Concept not found.");
  const lang = langOf(req);
  const seen = Array.isArray(req.body.seen) ? req.body.seen.slice(-8).map((s) => String(s).slice(0, 400)) : [];
  try {
    const text = await gemini.generate({
      system: `${persona(teacherOf(req), lang)}\n${topicContext(topic, concept)}\n${profileNote(req.body.profile)}`,
      messages: [{ role: "user", text: `Explain "${concept.name.en}" (${concept.ar}) in a completely new way, with a fresh analogy or everyday Pakistani example. 2–3 sentences, spoken aloud by a teacher. Do not repeat any of these:\n- ${seen.join("\n- ")}` }],
      maxTokens: 260,
    });
    res.json({ text, source: "gemini" });
  } catch (err) {
    if (err.code !== "NO_KEY") console.error("[tutor/explain]", err.message, err.detail || "");
    res.json({ text: null, source: "offline" });
  }
}));

// A hint for the drill the student is stuck on.
router.post("/hint", limiter, ah(async (req, res) => {
  const { topic } = await requireUnlocked(req.user._id, req.body.slug);
  const lang = langOf(req);
  const n = Math.max(0, Number(req.body.attempt) || 0);
  const drill = topic.drills[Number(req.body.drill)] || null;
  try {
    if (!drill) throw Object.assign(new Error("no drill"), { code: "NO_DRILL" });
    const text = await gemini.generate({
      system: `${persona(teacherOf(req), lang)}\n${topicContext(topic)}`,
      messages: [{ role: "user", text: `I'm stuck on this practice question: "${drill.prompt.en}"${drill.ar ? ` (${drill.ar})` : ""}. Give me ONE short hint (max 2 sentences). Don't tell me the answer.` }],
      maxTokens: 160,
    });
    res.json({ text, source: "gemini" });
  } catch (err) {
    if (!["NO_KEY", "NO_DRILL"].includes(err.code)) console.error("[tutor/hint]", err.message, err.detail || "");
    res.json({ text: topic.hints[n % topic.hints.length][lang], source: "offline" });
  }
}));

/* ---------- Writing checker ----------
   Students in Pakistan usually type with an Urdu keyboard, which produces Urdu letters (ک ی ہ ے) that look
   almost the same as Arabic ones but are different characters. The offline checker catches exactly that. */
const URDU_TO_ARABIC = { "ک": "ك", "ی": "ي", "ہ": "ه", "ھ": "ه", "ۃ": "ة", "ے": "ي", "ں": "ن", "ۓ": "ئ", "ۂ": "ه" };
const NOT_IN_ARABIC = ["پ", "چ", "ژ", "گ", "ٹ", "ڈ", "ڑ"];
const HARAKAT = /[ً-ْ]/;

function offlineCheck(text, lang) {
  const t = (en, ur) => (lang === "ur" ? ur : en);
  const comments = [];
  const fixed = [...text].map((ch) => URDU_TO_ARABIC[ch] || ch).join("");
  const swapped = [...new Set([...text].filter((ch) => URDU_TO_ARABIC[ch]))];
  swapped.forEach((ch) => comments.push({ kind: "issue", text: t(`"${ch}" is the Urdu letter. Arabic writes it as "${URDU_TO_ARABIC[ch]}".`, `"${ch}" اردو کا حرف ہے۔ عربی میں یہ "${URDU_TO_ARABIC[ch]}" لکھا جاتا ہے۔`) }));
  const foreign = [...new Set([...text].filter((ch) => NOT_IN_ARABIC.includes(ch)))];
  if (foreign.length) comments.push({ kind: "issue", text: t(`${foreign.join(" ")} don't exist in Arabic — they're Urdu-only letters.`, `${foreign.join(" ")} عربی میں نہیں ہوتے — یہ صرف اردو کے حروف ہیں۔`) });
  if (/[a-z]/i.test(text)) comments.push({ kind: "tip", text: t("Write the Arabic in Arabic script — use the keyboard below.", "عربی کو عربی رسم الخط میں لکھیں — نیچے والا کی بورڈ استعمال کریں۔") });
  if (/[؀-ۿ]/.test(text) && !HARAKAT.test(text)) comments.push({ kind: "tip", text: t("Add harakat (َ ِ ُ ْ ّ) so the reading is clear.", "حرکات (َ ِ ُ ْ ّ) لگائیں تاکہ پڑھائی واضح ہو۔") });
  const ok = !swapped.length && !foreign.length && !/[a-z]/i.test(text);
  if (ok) comments.unshift({ kind: "good", text: t("All the letters are proper Arabic letters. Well done!", "سارے حروف درست عربی حروف ہیں۔ شاباش!") });
  const summary = ok ? t("Looks good! For a full grammar check, the teacher needs the AI to be switched on.", "اچھا لگ رہا ہے! مکمل گرامر چیک کے لیے AI کا آن ہونا ضروری ہے۔")
    : t("A few letters need fixing — here's your sentence with Arabic letters.", "کچھ حروف درست کرنے ہیں — یہ رہا آپ کا جملہ عربی حروف کے ساتھ۔");
  return { summary, corrected: fixed !== text ? fixed : null, comments: comments.slice(0, 5) };
}

router.post("/check", limiter, ah(async (req, res) => {
  const { topic } = await requireUnlocked(req.user._id, req.body.slug);
  const text = str(req.body.text, { min: 1, max: 400, name: "Your writing" });
  const lang = langOf(req);
  try {
    const out = await gemini.generate({
      system: `${persona(teacherOf(req), lang)}\n${topicContext(topic)}\nYou are checking a short piece of Arabic a student wrote.`,
      messages: [{ role: "user", text: `Check my Arabic: «${text}»${req.body.goal ? ` (I was trying to write: ${String(req.body.goal).slice(0, 200)})` : ""}.\n` +
        `Watch for Urdu letters typed instead of Arabic ones (ک→ك, ی→ي, ہ/ھ→ه, ے→ي), missing or wrong harakat, gender agreement and word order.\n` +
        `Reply as JSON: {"summary": string (1–2 sentences, ${lang === "ur" ? "in Urdu" : "in English"}), "corrected": string (the corrected Arabic with full harakat, or "" if already correct), "comments": [{"kind": "good"|"issue"|"tip", "text": string (max 30 words, ${lang === "ur" ? "Urdu" : "English"})}]} with 1–4 comments.` }],
      maxTokens: 500, json: true,
    });
    const comments = (Array.isArray(out.comments) ? out.comments : []).filter((c) => c && typeof c.text === "string" && c.text.trim()).slice(0, 4)
      .map((c) => ({ kind: ["good", "issue", "tip"].includes(c.kind) ? c.kind : "tip", text: c.text.slice(0, 260) }));
    if (!comments.length) throw Object.assign(new Error("no usable comments"), { code: "EMPTY" });
    res.json({ summary: String(out.summary || "").slice(0, 300), corrected: String(out.corrected || "").slice(0, 400) || null, comments, source: "gemini" });
  } catch (err) {
    if (!["NO_KEY"].includes(err.code)) console.error("[tutor/check]", err.message, err.detail || "");
    res.json({ ...offlineCheck(text, lang), source: "offline" });
  }
}));

/* ---------- Pronunciation check ----------
   The student records themselves saying a word (the browser sends a short 16 kHz WAV); Gemini listens and compares it
   with the target, focusing on the sounds Urdu speakers find hard. Without a key the app switches to a self-check
   (play your recording next to the teacher's). */
const pronounceLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false,
  keyGenerator: (req) => req.user._id,
  message: { error: "Lots of practice — mashaAllah! Take a short break and try again in a few minutes." },
});
const MAX_AUDIO_B64 = 600 * 1024;

router.post("/pronounce", pronounceLimiter, ah(async (req, res) => {
  const target = str(req.body.target, { min: 1, max: 120, name: "Target" });
  if (!/[\u0621-\u064A]/.test(target)) throw new HttpError(400, "The target must be Arabic text.");
  const translit = typeof req.body.translit === "string" ? req.body.translit.slice(0, 120) : "";
  const audio = typeof req.body.audio === "string" ? req.body.audio : "";
  if (!audio || audio.length > MAX_AUDIO_B64) throw new HttpError(400, "Send a short recording (up to about 10 seconds).");
  const head = Buffer.from(audio.slice(0, 16), "base64");
  if (head.toString("ascii", 0, 4) !== "RIFF" || head.toString("ascii", 8, 12) !== "WAVE") throw new HttpError(400, "The recording must be a WAV file.");
  const lang = langOf(req);
  if (!gemini.enabled()) return res.status(503).json({ error: "Pronunciation feedback needs the AI to be switched on.", offline: true });
  let out;
  try {
    out = await gemini.generate({
      system: `You are a patient, expert Quran and Arabic pronunciation teacher (makharij and tajweed) for Pakistani students.
You hear a short recording of a student trying to say an Arabic word or phrase. Compare it with the target and judge ONLY the Arabic pronunciation.
Common Urdu-speaker mistakes to listen for: ث said as س; ذ ظ ض said as ز; ح said as ہ; ع dropped or said like ا; ق said like ک; ص ط said light like س ت; خ غ softened; short and long vowels mixed up; a missing shadda; no qalqala on ق ط ب ج د with sukoon; no ghunnah on نّ مّ.
If the recording is silent, unclear or a different word, say so kindly and give a low score. Be encouraging and specific: name the exact letter.`,
      messages: [{ role: "user", text: `Target: ${target}${translit ? ` (${translit})` : ""}.
Reply as JSON: {"score": integer 0-100, "verdict": "great"|"close"|"retry", "heard": string (what you heard, in Arabic script, "" if nothing), "tips": [up to 2 short tips, ${lang === "ur" ? "in simple Urdu (Urdu script)" : "in simple English"}, each under 25 words]}`,
        audio: { mimeType: "audio/wav", data: audio } }],
      maxTokens: 400, json: true, timeoutMs: 25000,
    });
  } catch (err) {
    if (err.code !== "NO_KEY") console.error("[tutor/pronounce]", err.message, err.detail || "");
    return res.status(503).json({ error: "The teacher couldn't listen right now — try the self-check instead.", offline: true });
  }
  const score = Math.max(0, Math.min(100, Math.round(Number(out.score) || 0)));
  const verdict = ["great", "close", "retry"].includes(out.verdict) ? out.verdict : score >= 85 ? "great" : score >= 60 ? "close" : "retry";
  const tips = (Array.isArray(out.tips) ? out.tips : []).filter((t) => typeof t === "string" && t.trim()).slice(0, 2).map((t) => t.slice(0, 220));
  // Up to 10 "great" attempts a day earn 5 XP each.
  const day = new Date().toISOString().slice(0, 10);
  const p = req.user.pronounce?.day === day ? req.user.pronounce : { day, great: 0 };
  let reward = null;
  if (verdict === "great" && p.great < 10) reward = await award(req.user._id, 5, R("Pronunciation", "تلفظ کی مشق", "تدريب النطق"), { pronounce: { day, great: p.great + 1 } });
  res.json({ score, verdict, heard: typeof out.heard === "string" ? out.heard.slice(0, 120) : "", tips, source: "gemini", ...(reward || { xpGained: 0 }) });
}));

// Natural voice: Gemini text-to-speech as WAV, in the chosen teacher's voice. Higher limit: every step is spoken.
const speakLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, limit: 150, standardHeaders: true, legacyHeaders: false,
  keyGenerator: (req) => req.user._id,
  message: { error: "Voice limit reached for now — switching to the browser voice." },
});

router.post("/speak", speakLimiter, ah(async (req, res) => {
  const text = str(req.body.text, { min: 1, max: 600, name: "Text" });
  const voice = gemini.VOICES.includes(req.body.voice) ? req.body.voice : config.gemini.voices[teacherOf(req)];
  try {
    const { wav, cached } = await gemini.speak(text, voice);
    res.set({ "content-type": "audio/wav", "cache-control": "private, max-age=86400", "x-tts-cache": cached ? "hit" : "miss" });
    res.send(wav);
  } catch (err) {
    if (err.code !== "NO_KEY") console.error("[tutor/speak]", err.message, err.detail || "");
    res.status(503).json({ error: err.code === "NO_KEY" ? "Natural voice needs GEMINI_API_KEY." : "Natural voice is unavailable right now." });
  }
}));

module.exports = router;
module.exports.offlineCheck = offlineCheck;
module.exports.persona = persona;
