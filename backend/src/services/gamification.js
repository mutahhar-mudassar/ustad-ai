const { store } = require("../store");
const { LESSONS } = require("./content");

// Badge names and descriptions in English, Urdu and Arabic; the app shows the learner's UI language.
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

const TRACE_GOOD = 70; // a letter traced with at least 2 of 3 stars

// XP reasons are stored in all three languages so the activity feed matches the learner's UI.
const R = (en, ur, ar = en) => ({ en, ur, ar });

const today = (now = new Date()) => now.toISOString().slice(0, 10);
const yesterday = (now = new Date()) => new Date(now.getTime() - 86400000).toISOString().slice(0, 10);

function levelInfo(xp) {
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  const floor = (level - 1) ** 2 * 100;
  const next = level ** 2 * 100;
  return { level, levelFloorXp: floor, nextLevelXp: next, progress: (xp - floor) / (next - floor) };
}

function nextStreak(user, now = new Date()) {
  const s = user.streak || { count: 0, lastActiveDate: null };
  if (s.lastActiveDate === today(now)) return s;
  if (s.lastActiveDate === yesterday(now)) return { count: s.count + 1, lastActiveDate: today(now) };
  return { count: 1, lastActiveDate: today(now) };
}

async function checkBadges(user) {
  const owned = new Set(user.badges || []);
  const earned = [];
  const add = (code) => { if (!owned.has(code)) { owned.add(code); earned.push(code); } };

  const mastered = await store.db.progress.count({ userId: user._id, status: "mastered" });
  const studied = await store.db.progress.count({ userId: user._id, status: "mastered", placed: { $ne: true } }); // lessons actually taken, not tested out
  if (studied >= 1) add("first-lesson");
  if (studied >= 3) add("three-lessons");
  if (mastered >= LESSONS.length) add("all-lessons");
  if ((await store.db.progress.count({ userId: user._id, perfect: true })) > 0) add("perfect");
  if ((await store.db.attempts.count({ userId: user._id, passed: true })) > 0) add("practice-pro");
  if ((await store.db.progress.count({ userId: user._id, status: "mastered", placed: true })) > 0) add("head-start");
  if (await store.db.progress.findOne({ userId: user._id, slug: "fatiha", status: "mastered", placed: { $ne: true } })) add("fatiha");
  const studiedSlugs = (await store.db.progress.find({ userId: user._id, status: "mastered", placed: { $ne: true } })).map((p) => p.slug);
  if (["ikhlas", "falaq", "nas"].every((s) => studiedSlugs.includes(s))) add("three-quls");
  if (Object.values(user.traced || {}).filter((v) => v >= TRACE_GOOD).length >= 28) add("khattat");
  if ((user.streak?.count || 0) >= 3) add("streak-3");
  if ((user.streak?.count || 0) >= 7) add("streak-7");
  if ((user.reviews || 0) >= 20) add("flashcard-fan");
  if ((user.questionsAsked || 0) >= 5) add("curious");
  return { badges: [...owned], earned };
}

// Award XP, keep the streak alive, log activity and unlock badges in one place.
async function award(userId, xp, reason, extra = {}) {
  const user = await store.db.users.findOne({ _id: userId });
  const streak = nextStreak(user);
  const totalXp = (user.xp || 0) + xp;
  const updated = { ...user, ...extra, xp: totalXp, streak };
  const { badges, earned } = await checkBadges(updated);
  await store.db.users.update({ _id: userId }, { ...extra, xp: totalXp, streak, badges, ...levelInfo(totalXp) });
  if (xp > 0) await store.db.activity.insert({ userId, date: today(), xp, reason, at: Date.now() });
  return {
    xpGained: xp,
    xp: totalXp,
    ...levelInfo(totalXp),
    streak,
    newBadges: earned.map((code) => ({ code, ...BADGES[code] })),
  };
}

module.exports = { BADGES, levelInfo, award, checkBadges, today, yesterday, R, TRACE_GOOD };
