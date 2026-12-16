// WhatsApp message texts in English, Urdu and Arabic. The backend builds the words; n8n only delivers them,
// so every automation speaks the student's language without editing workflows.
// WhatsApp formatting: *bold*, _italic_.

const pick = (lang, m) => m[lang] || m.en;
const KEYCAP = ["1️⃣", "2️⃣", "3️⃣"];
const link = (appUrl, hash = "") => `${appUrl.replace(/\/$/, "")}/${hash ? "#/" + hash : ""}`;

const M = {
  welcome: (u, appUrl) => pick(u.uiLang, {
    en: `Assalamu alaikum ${u.firstName}! 🌙\nWelcome to *Ustad AI* — your Arabic teacher.\n\nOn WhatsApp you can send:\n• *quiz* — a quick question (+10 XP)\n• *word* — Arabic word of the day\n• *progress* — your XP and streak\n• *lesson* — continue learning\n• *help* — talk to our team\n• *stop* — no more messages\n\nStart here: ${link(appUrl, "dashboard")}`,
    ur: `السلام علیکم ${u.firstName}! 🌙\n*استاد AI* میں خوش آمدید — آپ کا عربی استاد۔\n\nواٹس ایپ پر یہ بھیجیں:\n• *کوئز* — ایک فوری سوال (+10 XP)\n• *لفظ* — آج کا عربی لفظ\n• *ترقی* — آپ کے XP اور اسٹریک\n• *سبق* — پڑھائی جاری رکھیں\n• *مدد* — ہماری ٹیم سے بات کریں\n• *بند* — مزید پیغامات نہیں\n\nیہاں سے شروع کریں: ${link(appUrl, "dashboard")}`,
    ar: `السلام عليكم ${u.firstName}! 🌙\nأهلًا بك في *أستاذ AI* — معلّمك للغة العربية.\n\nأرسل على واتساب:\n• *اختبار* — سؤال سريع (+10 نقاط)\n• *كلمة* — كلمة اليوم\n• *تقدم* — نقاطك وسلسلتك\n• *درس* — تابع التعلّم\n• *مساعدة* — تحدّث مع فريقنا\n• *توقف* — إيقاف الرسائل\n\nابدأ من هنا: ${link(appUrl, "dashboard")}`,
  }),
  streak: (u, appUrl, n) => pick(u.uiLang, {
    en: `🔥 ${u.firstName}, your *${n}-day streak* ends tonight! One short lesson keeps it alive.\n${link(appUrl, "dashboard")}`,
    ur: `🔥 ${u.firstName}، آپ کا *${n} دن کا اسٹریک* آج رات ختم ہو جائے گا! ایک چھوٹا سا سبق اسے بچا لے گا۔\n${link(appUrl, "dashboard")}`,
    ar: `🔥 ${u.firstName}، سلسلتك من *${n} أيام* تنتهي الليلة! درس قصير يحافظ عليها.\n${link(appUrl, "dashboard")}`,
  }),
  weekly: (u, appUrl, s) => pick(u.uiLang, {
    en: `📊 *Your week with Ustad AI*\n+${s.weekXp} XP · Level ${s.level} · 🔥 ${s.streak}-day streak\nTopics mastered: ${s.mastered}/${s.total}\n${s.next ? `Next up: *${s.next.en}*` : "You've finished the course — mashaAllah! 🎉"}\n${link(appUrl, "dashboard")}`,
    ur: `📊 *استاد AI کے ساتھ آپ کا ہفتہ*\n+${s.weekXp} XP · لیول ${s.level} · 🔥 ${s.streak} دن کا اسٹریک\nمکمل اسباق: ${s.mastered}/${s.total}\n${s.next ? `اگلا سبق: *${s.next.ur}*` : "آپ نے کورس مکمل کر لیا — ماشاءاللہ! 🎉"}\n${link(appUrl, "dashboard")}`,
    ar: `📊 *أسبوعك مع أستاذ AI*\n+${s.weekXp} نقطة · المستوى ${s.level} · 🔥 سلسلة ${s.streak} أيام\nالدروس المتقنة: ${s.mastered}/${s.total}\n${s.next ? `التالي: *${s.next.en}*` : "أكملت الدورة — ما شاء الله! 🎉"}\n${link(appUrl, "dashboard")}`,
  }),
  menu: (lang) => pick(lang, {
    en: "Send *quiz* (a quick question, +10 XP), *word* (word of the day), *progress*, *lesson*, *help* (talk to our team) or *stop*. Or ask me any question about Arabic!",
    ur: "*کوئز* (ایک فوری سوال، +10 XP)، *لفظ* (آج کا لفظ)، *ترقی*، *سبق*، *مدد* (ٹیم سے بات) یا *بند* بھیجیں۔ یا عربی کے بارے میں کوئی بھی سوال پوچھیں!",
    ar: "أرسل *اختبار* (سؤال سريع، +10 نقاط)، *كلمة* (كلمة اليوم)، *تقدم*، *درس*، *مساعدة* (فريق الدعم) أو *توقف*. أو اسألني أي سؤال عن العربية!",
  }),
  progress: (lang, s, appUrl) => pick(lang, {
    en: `⭐ Level ${s.level} · ${s.xp} XP\n🔥 ${s.streak}-day streak\n📚 ${s.mastered}/${s.total} topics mastered\n${s.next ? `Next: *${s.next.en}* → ${link(appUrl, "lesson/" + s.nextSlug)}` : "Course complete! 🎉"}`,
    ur: `⭐ لیول ${s.level} · ${s.xp} XP\n🔥 ${s.streak} دن کا اسٹریک\n📚 ${s.mastered}/${s.total} اسباق مکمل\n${s.next ? `اگلا: *${s.next.ur}* ← ${link(appUrl, "lesson/" + s.nextSlug)}` : "کورس مکمل! 🎉"}`,
    ar: `⭐ المستوى ${s.level} · ${s.xp} نقطة\n🔥 سلسلة ${s.streak} أيام\n📚 ${s.mastered}/${s.total} دروس متقنة\n${s.next ? `التالي: *${s.next.en}* ← ${link(appUrl, "lesson/" + s.nextSlug)}` : "أكملت الدورة! 🎉"}`,
  }),
  word: (lang, c) => pick(lang, {
    en: `📖 *Word of the day*\n\n${c.front}\n_${c.sub || ""}_\n= ${c.back.en}`,
    ur: `📖 *آج کا لفظ*\n\n${c.front}\n_${c.sub || ""}_\n= ${c.back.ur}`,
    ar: `📖 *كلمة اليوم*\n\n${c.front}\n_${c.sub || ""}_\n= ${c.back.en}`,
  }),
  lesson: (lang, s, appUrl) => pick(lang, {
    en: s.next ? `Your next lesson: *${s.next.en}*\n${link(appUrl, "lesson/" + s.nextSlug)}` : `You've finished every lesson! Review flashcards here: ${link(appUrl, "practice")}`,
    ur: s.next ? `آپ کا اگلا سبق: *${s.next.ur}*\n${link(appUrl, "lesson/" + s.nextSlug)}` : `آپ نے سارے اسباق مکمل کر لیے! فلیش کارڈز یہاں دہرائیں: ${link(appUrl, "practice")}`,
    ar: s.next ? `درسك التالي: *${s.next.en}*\n${link(appUrl, "lesson/" + s.nextSlug)}` : `أكملت كل الدروس! راجع البطاقات هنا: ${link(appUrl, "practice")}`,
  }),
  stopped: (lang) => pick(lang, { en: "Okay — no more reminders. Send *start* any time to turn them back on.", ur: "ٹھیک ہے — مزید یاد دہانیاں نہیں۔ دوبارہ چالو کرنے کے لیے کبھی بھی *شروع* بھیجیں۔", ar: "حسنًا — لا مزيد من التذكيرات. أرسل *ابدأ* في أي وقت لإعادتها." }),
  started: (lang) => pick(lang, { en: "✅ Reminders are on. See you in class!", ur: "✅ یاد دہانیاں چالو ہو گئیں۔ کلاس میں ملتے ہیں!", ar: "✅ تم تفعيل التذكيرات. نراك في الدرس!" }),
  handoff: (lang) => pick(lang, { en: "🙋 Got it — someone from our team will reply here shortly. You can describe your problem now.", ur: "🙋 ٹھیک ہے — ہماری ٹیم کا کوئی رکن جلد یہیں جواب دے گا۔ آپ اپنا مسئلہ ابھی لکھ دیں۔", ar: "🙋 حسنًا — سيرد عليك أحد أعضاء فريقنا هنا قريبًا. يمكنك وصف مشكلتك الآن." }),
  unknown: (lang, appUrl) => pick(lang, {
    en: `Assalamu alaikum! This number isn't linked to an Ustad AI account yet.\nSign up free: ${link(appUrl, "register")}\n(Add this WhatsApp number in your profile.)\n\nSend *word* for today's Arabic word, or *help* to talk to us.`,
    ur: `السلام علیکم! یہ نمبر ابھی استاد AI اکاؤنٹ سے منسلک نہیں۔\nمفت رجسٹر کریں: ${link(appUrl, "register")}\n(پروفائل میں یہ واٹس ایپ نمبر شامل کریں۔)\n\nآج کے عربی لفظ کے لیے *لفظ*، یا ہم سے بات کے لیے *مدد* بھیجیں۔`,
    ar: `السلام عليكم! هذا الرقم غير مرتبط بحساب في أستاذ AI بعد.\nسجّل مجانًا: ${link(appUrl, "register")}\n(أضف رقم واتساب هذا في ملفك الشخصي.)\n\nأرسل *كلمة* لكلمة اليوم، أو *مساعدة* للتحدث معنا.`,
  }),
  regHelpAck: (lang) => pick(lang, {
    en: "Assalamu alaikum! We got your sign-up help request 🙏 Our team will reply here on WhatsApp soon.",
    ur: "السلام علیکم! ہمیں رجسٹریشن میں مدد کی آپ کی درخواست مل گئی 🙏 ہماری ٹیم جلد یہیں واٹس ایپ پر جواب دے گی۔",
    ar: "السلام عليكم! وصلنا طلب مساعدتك في التسجيل 🙏 سيرد فريقنا عليك هنا قريبًا.",
  }),
  certificate: (u, c) => pick(u.uiLang, {
    en: `🎓 MashaAllah ${u.firstName}! You completed *${c.unitTitle.en}* and earned your certificate.\nID: ${c.code}\nDownload or share it: ${c.url}`,
    ur: `🎓 ماشاءاللہ ${u.firstName}! آپ نے *${c.unitTitle.ur}* مکمل کر لیا اور آپ کی سند تیار ہے۔\nنمبر: ${c.code}\nڈاؤن لوڈ یا شیئر کریں: ${c.url}`,
    ar: `🎓 ما شاء الله ${u.firstName}! أكملت *${c.unitTitle.ar}* وحصلت على شهادتك.\nالرقم: ${c.code}\nحمّلها أو شاركها: ${c.url}`,
  }),
  // Daily quiz: q = { prompt, choices: [text, text, text] } already in the right language.
  quiz: (lang, q, daily) => pick(lang, {
    en: `📝 *${daily ? "Daily Arabic quiz" : "Quick quiz"}*\n\n${q.prompt}\n\n${q.choices.map((c, i) => `${KEYCAP[i]} ${c}`).join("\n")}\n\nReply *1*, *2* or *3* (+10 XP if right).`,
    ur: `📝 *${daily ? "آج کا عربی کوئز" : "فوری کوئز"}*\n\n${q.prompt}\n\n${q.choices.map((c, i) => `${KEYCAP[i]} ${c}`).join("\n")}\n\nجواب میں *1*، *2* یا *3* بھیجیں (درست جواب پر +10 XP)۔`,
    ar: `📝 *${daily ? "اختبار العربية اليومي" : "اختبار سريع"}*\n\n${q.prompt}\n\n${q.choices.map((c, i) => `${KEYCAP[i]} ${c}`).join("\n")}\n\nأرسل *1* أو *2* أو *3* (+10 نقاط للإجابة الصحيحة).`,
  }),
  quizRight: (lang, xp, streak) => pick(lang, {
    en: `✅ Correct! +${xp} XP · 🔥 ${streak}-day streak. Send *quiz* for another one.`,
    ur: `✅ درست! +${xp} XP · 🔥 ${streak} دن کا اسٹریک۔ ایک اور سوال کے لیے *کوئز* بھیجیں۔`,
    ar: `✅ صحيح! +${xp} نقاط · 🔥 سلسلة ${streak} أيام. أرسل *اختبار* لسؤال آخر.`,
  }),
  quizWrong: (lang, n, answer, xp) => pick(lang, {
    en: `Not quite — the answer was *${n}) ${answer}*. You still get +${xp} XP for trying 💪 Send *quiz* to try another.`,
    ur: `صحیح جواب تھا *${n}) ${answer}*۔ کوشش کرنے پر پھر بھی +${xp} XP 💪 ایک اور کے لیے *کوئز* بھیجیں۔`,
    ar: `ليس تمامًا — الإجابة الصحيحة *${n}) ${answer}*. لك +${xp} نقاط على المحاولة 💪 أرسل *اختبار* لسؤال آخر.`,
  }),
  quizNone: (lang) => pick(lang, { en: "There's no open question right now. Send *quiz* to get one!", ur: "ابھی کوئی سوال کھلا نہیں۔ نیا سوال لینے کے لیے *کوئز* بھیجیں!", ar: "لا يوجد سؤال مفتوح الآن. أرسل *اختبار* لتحصل على سؤال!" }),
  quizLimit: (lang) => pick(lang, { en: "That's enough quizzes for today — mashaAllah! Come back tomorrow, or continue in the app.", ur: "آج کے لیے کافی کوئز ہو گئے — ماشاءاللہ! کل دوبارہ آئیں، یا ایپ میں پڑھائی جاری رکھیں۔", ar: "يكفي هذا لليوم — ما شاء الله! عد غدًا أو تابع في التطبيق." }),
  milestone: (u, kind, d) => pick(u.uiLang, {
    en: kind === "course" ? `🏆 MashaAllah ${u.firstName}! You've completed the whole Ustad AI course!` : kind === "level" ? `⭐ ${u.firstName}, you reached *Level ${d.level}*! Keep going.` : `🏅 New badge: *${d.badge.en}* ${d.icon}`,
    ur: kind === "course" ? `🏆 ماشاءاللہ ${u.firstName}! آپ نے استاد AI کا پورا کورس مکمل کر لیا!` : kind === "level" ? `⭐ ${u.firstName}، آپ *لیول ${d.level}* پر پہنچ گئے! جاری رکھیں۔` : `🏅 نیا بیج: *${d.badge.ur}* ${d.icon}`,
    ar: kind === "course" ? `🏆 ما شاء الله ${u.firstName}! أكملت دورة أستاذ AI كاملة!` : kind === "level" ? `⭐ ${u.firstName}، وصلت إلى *المستوى ${d.level}*! استمر.` : `🏅 وسام جديد: *${d.badge.ar}* ${d.icon}`,
  }),
};

// Keywords accepted on WhatsApp, in all three languages (and common Roman Urdu).
const COMMANDS = {
  menu: ["menu", "hi", "hello", "salam", "salaam", "assalamualaikum", "start menu", "مینو", "قائمة", "سلام", "السلام علیکم", "السلام عليكم"],
  quiz: ["quiz", "kwiz", "test", "imtihan", "imtehan", "سوال", "کوئز", "کویز", "اختبار", "امتحان"],
  word: ["word", "lafz", "لفظ", "كلمة", "کلمہ"],
  progress: ["progress", "taraqqi", "ترقی", "پروگریس", "تقدم"],
  lesson: ["lesson", "sabaq", "سبق", "درس"],
  help: ["help", "agent", "human", "support", "madad", "مدد", "مساعدة", "مساعده", "انسان"],
  stop: ["stop", "unsubscribe", "band", "بند", "توقف", "ایقاف"],
  start: ["start", "subscribe", "shuru", "شروع", "ابدأ", "ابدا"],
};

function detectCommand(text) {
  const t = String(text || "").trim().toLowerCase().replace(/[!.؟?،,]+$/g, "");
  for (const [cmd, words] of Object.entries(COMMANDS)) if (words.includes(t)) return cmd;
  return null;
}

// Guess the language of a free-text message: Urdu-only letters → ur, other Arabic script → ar, else en.
// Roman Urdu (kya, hai, nahi, …) counts as Urdu; other Latin text as English. Single keywords use the student's setting.
const ROMAN_URDU = /\b(kya|kia|hai|hain|nahi|nahin|mein|main|aap|ap|ka|ki|ke|ko|se|kaise|kaisay|kyun|kyon|mujhe|samajh|batao|bataen|karna|kar|raha|rahi|tha|thi|acha|accha|theek|shukriya|hota|hoti)\b/i;
function detectLang(text, fallback = "en") {
  // Ignore digits (incl. Arabic ١٢٣ and Urdu ۱۲۳), punctuation and emoji: "۲" is a quiz answer, not Arabic text.
  const s = String(text || "").replace(/[\d\u0660-\u0669\u06F0-\u06F9\s\p{P}\p{S}]/gu, " ").trim();
  if (!s) return fallback;
  if (/[ٹڈڑںےۓپچژگکیہھ]/.test(s)) return "ur";
  if (/[؀-ۿ]/.test(s)) return "ar";
  if (/[a-z]/i.test(s)) {
    if (s.trim().split(/\s+/).length < 2) return fallback === "ar" ? "en" : fallback; // one word: can't tell
    return ROMAN_URDU.test(s) ? "ur" : "en";
  }
  return fallback;
}

// A quiz answer: "1", "2", "3" (also Arabic-Indic ١٢٣ and Urdu ۱۲۳ digits, with an optional ")" or ".").
function quizDigit(text) {
  const m = String(text || "").trim().match(/^\*?([1-3١-٣۱-۳])\*?\s*[).]?$/);
  if (!m) return null;
  return "123١٢٣۱۲۳".indexOf(m[1]) % 3 + 1;
}

module.exports = { M, detectCommand, detectLang, quizDigit, COMMANDS };
