// Interface language (English / Urdu / Arabic) with right-to-left layout, plus the separate "explanation language"
// (Urdu or English) the teacher speaks in. Course content carries { en, ur } and is picked with X(); UI strings use t().
import { session } from "./api.js";

const D = {
  en: {
    brand: "Ustad AI", tagline: "Learn Arabic — Quran reading first, then everyday Arabic", "nav.home": "Home", "nav.learn": "Course", "nav.practice": "Review", "nav.ranks": "Ranks",
    login: "Log in", start: "Start free", logout: "Log out", back: "Back", continue: "Continue", next: "Next", skip: "Skip", save: "Save", send: "Send", close: "Close", awesome: "Awesome",
    "streak.title": "Day streak", "xp.title": "Level and XP", level: "Level", "lv": "Lv",
    // landing
    "land.h1a": "Your own", "land.h1b": "Arabic teacher", "land.h1c": "— in Urdu, English or Arabic",
    "land.p": "A friendly Ustad or Ustadha teaches you to read the Quran letter by letter, then everyday Arabic. Explanations in Urdu or English, voice and lip-sync, practice, flashcards and WhatsApp reminders.",
    "land.cta": "Start learning — free", "land.have": "I have an account",
    "f1": "Teaches like a real Ustad", "f1d": "Explains, writes on the board, checks your understanding — and explains again in a new way when needed.",
    "f2": "Built for Pakistani students", "f2d": "Uses what you know from Urdu: zabar, zer, pesh, shared letters and words — and fixes Urdu habits.",
    "f3": "Quran first, then Fusha", "f3d": "From the 28 letters to Al-Fatiha with meaning, then the short surahs with tajweed — and everyday Arabic: greetings, sentences, numbers.",
    "f4": "Adapts to you", "f4d": "A placement test skips what you know. Fast learners get the quick version; others get extra support.",
    "f5": "WhatsApp + live help", "f5d": "Word of the day, streak reminders and a real support team on WhatsApp and live chat.",
    "f6": "Practice that sticks", "f6d": "Build-the-word drills, a writing checker, spaced-repetition flashcards, XP and badges.",
    "path1": "Placement test", "path1d": "2 minutes — start at your level", "path2": "Lessons", "path2d": "Explain → example → check", "path3": "Writing board", "path3d": "Watch it written, spot the mistake", "path4": "Review", "path4d": "Drills, flashcards, WhatsApp",
    // auth
    "auth.welcome": "Assalamu alaikum 👋", "auth.loginSub": "Log in to continue learning.", "auth.createTitle": "Create your account", "auth.createSub": "Free. Choose your teacher and language.",
    "auth.name": "Your name", "auth.email": "Email", "auth.password": "Password", "auth.pwHint": "At least 8 characters", "auth.phone": "WhatsApp number (optional)", "auth.phoneHint": "e.g. 0300 1234567 — for reminders and support",
    "auth.optin": "Send me reminders and my word of the day on WhatsApp", "auth.teacher": "Choose your teacher", "auth.explain": "Teacher explains in", "auth.create": "Create account",
    "auth.forgot": "Forgot password?", "auth.noAccount": "New here?", "auth.haveAccount": "Already have an account?", "auth.forgotTitle": "Reset your password", "auth.forgotSub": "We'll email you a reset link.",
    "auth.sendLink": "Send reset link", "auth.newPw": "New password", "auth.setPw": "Set new password", "auth.verifying": "Verifying your email…", "auth.verified": "Email verified! ✅", "auth.pwChanged": "Password changed — please log in.",
    "auth.devLink": "Dev mode: open the link", "auth.welcomeToast": "Welcome aboard! Check your email to verify your account.", "auth.welcomeDemo": "Welcome! Your progress saves on this device.",
    "help.need": "Trouble signing up?", "help.chat": "Live chat", "help.wa": "WhatsApp us", "help.form": "Send us a message",
    "help.title": "We'll help you sign up", "help.sub": "Tell us what's going wrong. Our team replies by email or WhatsApp.", "help.contact": "Email or WhatsApp number", "help.msg": "What's the problem?",
    "help.sent": "Thanks! We got your message. Our team will reply soon.", "help.sentWa": "Thanks! We'll reply on WhatsApp soon.",
    // dashboard
    "dash.hi": "Assalamu alaikum, {name}", "dash.sub": "Keep your streak going — a few minutes a day is enough.", "dash.continue": "Continue learning", "dash.next": "Up next · Topic {n}",
    "dash.start": "Start", "dash.done": "Course complete — mashaAllah! 🎉", "dash.doneSub": "Keep your Arabic fresh with flashcards.", "dash.review": "Review",
    "dash.placeT": "Already know some Arabic?", "dash.placeD": "Take the 2-minute placement test and skip what you know.", "dash.placeB": "Take the test",
    "dash.waT": "Get reminders on WhatsApp", "dash.waD": "Word of the day, streak reminders and support.", "dash.waB": "Add my number",
    "dash.xp14": "XP · last 14 days", "dash.mastered": "Topics", "dash.cards": "Cards due", "dash.practice": "Practice sets", "dash.streak": "Streak", "dash.badges": "Badges", "dash.recent": "Recent activity", "dash.none": "Nothing yet — start your first lesson!",
    // course
    "learn.title": "Your course", "learn.sub": "Master each topic to unlock the next.", "unit.quran": "Unit 1 · Quranic reading", "unit.msa": "Unit 3 · Modern Standard Arabic",
    "st.mastered": "Mastered", "st.available": "Ready", "st.locked": "Locked", "st.placed": "Tested out", "learn.go": "Start lesson", "learn.again": "Review lesson", "learn.practice": "Practice", "learn.topic": "Topic {n}",
    // classroom
    "cls.course": "Course", "cls.says": "{name} says", "cls.explainIn": "Explain in", "cls.another": "Here's another way to look at it", "cls.keyIdea": "Key idea", "cls.example": "Example", "cls.check": "Quick check ✏️",
    "cls.correct": "Correct", "cls.review": "Let's review", "cls.got": "Got it →", "cls.differently": "Explain differently", "cls.replay": "Replay", "cls.listen": "Listen", "cls.recap": "Quick recap from last time 🧠", "cls.recapGo": "Got it — let's go →",
    "cls.recapFrom": "From {topic} — this one was tricky last time.", "cls.fast": "⚡ Fast track", "cls.support": "🌱 Extra support", "cls.ai": "✨ AI explanation", "cls.thinking": "Thinking of a brand-new way to explain this…",
    "cls.captions": "📝 Captions only — no {lang} voice on this device", "cls.board": "Writing board", "cls.writing": "Writing", "cls.mistakeQ": "Wait — before we read it… there's a mistake on the board. Can you spot it?", "cls.spot": "🔎 Spot the mistake",
    "cls.fix": "✍️ Fix it", "cls.fixing": "Fixing…", "cls.readAll": "Now let's read the whole board together.", "cls.finish": "Finish lesson →", "cls.mastered": "{topic} mastered!", "cls.score": "Mastery {score}% · {first}/{total} right first time",
    "cls.flawless": "💎 flawless", "cls.caught": "🔎 mistake caught +{xp} XP", "cls.xpEarned": "XP earned", "cls.nextUp": "Next: practise with drills — or go to the next topic.", "cls.doDrills": "✍️ Practice drills", "cls.nextTopic": "Next topic →",
    "cls.line": "Line {n}", "cls.greatCatch": "Great catch! ", "cls.goodTry": "Good try — the mistake is on line {n}. ", "cls.letsFix": "Let me fix that.", "cls.home": "Home",
    // drills
    "dr.title": "Practice: {topic}", "dr.sub": "{n} questions. Get them all right to finish.", "dr.check": "Check", "dr.clear": "Clear", "dr.hint": "💡 Hint", "dr.right": "Correct! ✅", "dr.wrong": "Not quite — try again.",
    "dr.done": "Practice complete! 🎉", "dr.doneSub": "{right}/{n} right first time.", "dr.again": "Try again", "dr.write": "✍️ Write it yourself", "dr.writeSub": "Write a word or sentence from this lesson. The checker catches Urdu letters typed instead of Arabic ones.",
    "dr.checkWriting": "Check my writing", "dr.corrected": "Corrected", "dr.space": "space", "dr.del": "⌫", "dr.build": "Tap the pieces in order (right to left).", "dr.of": "Question {i} of {n}",
    // placement
    "pl.title": "Placement test", "pl.intro": "Answer what you can — tap \"I don't know\" when you're not sure. Guessing only makes the lessons harder!", "pl.start": "Start the test", "pl.idk": "I don't know",
    "pl.result": "You start at Topic {n}: {topic}", "pl.resultSub": "{tested} topics marked as known. Their flashcards are in your review deck.", "pl.fromStart": "We'll start from the very first letter — perfect.", "pl.go": "Start my lesson",
    "pl.done": "You've taken the test. Retaking can only move you forward.", "pl.retake": "Retake",
    // flashcards
    "fc.title": "Review", "fc.sub": "Spaced repetition: cards come back just before you'd forget them.", "fc.tap": "Tap to flip", "fc.again": "Again", "fc.hard": "Hard", "fc.good": "Good", "fc.easy": "Easy",
    "fc.caught": "All caught up! ✨", "fc.caughtSub": "Come back later — or finish a lesson to add new cards.", "fc.deck": "{due} due · {deck} in your deck",
    // ranks
    "lb.title": "Leaderboard", "lb.sub": "Top learners by XP.", "lb.you": "(you)", "lb.rank": "Your rank: #{rank}",
    // profile
    "pr.title": "Profile & settings", "pr.name": "Name", "pr.photo": "Change photo", "pr.uiLang": "App language", "pr.explain": "Explanations in", "pr.teacher": "Teacher", "pr.wa": "WhatsApp",
    "pr.waOn": "Send reminders and word of the day", "pr.saved": "Saved ✓", "pr.voice": "Voice", "pr.natural": "Natural AI voice (Gemini)", "pr.naturalOff": "Natural voice needs the server's Gemini key.", "pr.mute": "Mute the teacher",
    "pr.speed": "Speaking speed", "pr.devVoice": "Device voice — {lang}", "pr.noVoice": "No {lang} voice on this device (captions will show instead). Microsoft Edge and Android include Urdu and Arabic voices.", "pr.test": "▶ Test voice",
    "pr.support": "Support", "pr.supportSub": "Questions about your account or the app?",
    // chat
    "chat.ask": "Ask {name}", "chat.placeholder": "Ask anything — Urdu, English or Arabic…", "chat.hello": "Assalamu alaikum! We're on {topic}. Ask me anything.",
    // misc
    "lang.en": "English", "lang.ur": "Urdu", "lang.ar": "Arabic", "t.ustad": "Ustad", "t.ustadha": "Ustadha", "t.role": "your Arabic teacher", "err.title": "Something went wrong",
    "lvl.up": "Level {n}!", "lvl.sub": "You levelled up. Keep going!", "photo.off": "Photo uploads are off in the demo.",
    // units, tracing, pronunciation, certificates
    "unit.juz": "Unit 2 · Short surahs and tajweed", "learn.both": "After Al-Fatiha, Units 2 and 3 both open — study them in any order.", "learn.unitLocked": "Opens when you finish Unit 1 (Al-Fatiha).",
    "learn.trace": "Letter tracing", "learn.certs": "Certificates",
    "tc.title": "Letter tracing", "tc.sub": "Trace each letter with your finger or mouse. Stay on the shape — and don't forget the dots!", "tc.clear": "Clear", "tc.check": "Check my letter",
    "tc.next": "Next letter", "tc.prev": "Previous", "tc.hear": "Hear it", "tc.progress": "{n} of 28 letters written neatly", "tc.best": "Best {n}%",
    "tc.great": "Beautiful writing — mashaAllah!", "tc.good": "Good! Once more for 3 stars.", "tc.ok": "Getting there — trace a little more carefully.", "tc.try": "Trace over the whole grey letter.",
    "tc.dots": "Don't forget the dot(s)!", "tc.outside": "Try to stay inside the shape.", "tc.cover": "Cover more of the letter.", "tc.empty": "Trace the letter first.",
    "dash.traceT": "Practise writing the letters", "dash.traceD": "Trace all 28 letters with your finger and earn the Khattat badge.", "dash.traceB": "Start tracing",
    "pn.say": "Say it", "pn.title": "Say it yourself", "pn.tap": "Tap the mic, say it, then tap again.", "pn.listening": "Listening… tap to stop", "pn.checking": "Your teacher is listening…",
    "pn.mine": "My voice", "pn.teacher": "Teacher", "pn.again": "Try again", "pn.great": "Excellent!", "pn.close": "Very close!", "pn.retry": "Let's try again", "pn.heard": "I heard",
    "pn.noMic": "The microphone isn't available here. Open Ustad AI in your phone or computer browser and allow the microphone.", "pn.denied": "Please allow the microphone to practise speaking.",
    "pn.silent": "I couldn't hear you — come a little closer to the mic and speak up.", "pn.self": "Listen to both. Did yours sound the same?", "pn.selfYes": "Yes, close!", "pn.selfNo": "Not yet",
    "pn.selfYesMsg": "MashaAllah! Keep saying it out loud.", "pn.selfNoMsg": "Listen to the teacher once more, then try again slowly.", "pn.score": "Score",
    "ce.title": "Certificates", "ce.sub": "Finish every topic in a unit to earn its certificate. You can download, print or share it.", "ce.view": "View certificate", "ce.progress": "{done} of {total} topics",
    "ce.needPractice": "Pass the practice drills for the topics you tested out of: {list}", "ce.download": "Download image", "ce.print": "Print / save as PDF", "ce.copy": "Copy link", "ce.copied": "Link copied!",
    "ce.verified": "Verified certificate", "ce.verifiedSub": "Issued by Ustad AI to {name} on {date}.", "ce.notFound": "We couldn't find a certificate with this code.", "ce.newT": "Certificate earned!", "ce.open": "Open my certificate", "ce.mine": "My certificates", "ce.earned": "Earned",
  },
  ur: {
    brand: "استاد AI", tagline: "عربی سیکھیں — پہلے قرآن پڑھنا، پھر روزمرہ عربی", "nav.home": "ہوم", "nav.learn": "کورس", "nav.practice": "دہرائی", "nav.ranks": "درجہ بندی",
    login: "لاگ اِن", start: "مفت شروع کریں", logout: "لاگ آؤٹ", back: "واپس", continue: "جاری رکھیں", next: "اگلا", skip: "چھوڑیں", save: "محفوظ کریں", send: "بھیجیں", close: "بند کریں", awesome: "زبردست",
    "streak.title": "روزانہ اسٹریک", "xp.title": "لیول اور XP", level: "لیول", lv: "لیول",
    "land.h1a": "آپ کا اپنا", "land.h1b": "عربی استاد", "land.h1c": "— اردو، انگریزی یا عربی میں",
    "land.p": "ایک مہربان استاد یا استانی آپ کو حرف بہ حرف قرآن پڑھنا سکھاتے ہیں، پھر روزمرہ عربی۔ اردو یا انگریزی میں سمجھانا، آواز اور ہونٹوں کی حرکت، مشق، فلیش کارڈز اور واٹس ایپ یاد دہانیاں۔",
    "land.cta": "سیکھنا شروع کریں — مفت", "land.have": "میرا اکاؤنٹ ہے",
    f1: "اصل استاد کی طرح پڑھاتا ہے", f1d: "سمجھاتا ہے، تختی پر لکھتا ہے، سمجھ جانچتا ہے — اور ضرورت ہو تو نئے انداز سے دوبارہ سمجھاتا ہے۔",
    f2: "پاکستانی طلبہ کے لیے", f2d: "اردو سے جو آپ جانتے ہیں اسی سے آگے بڑھتا ہے: زبر، زیر، پیش، مشترک حروف اور الفاظ — اور اردو کی عادتیں درست کرتا ہے۔",
    f3: "پہلے قرآن، پھر فصیح عربی", f3d: "۲۸ حروف سے سورۃ الفاتحہ معنی کے ساتھ، پھر چھوٹی سورتیں تجوید کے ساتھ — اور روزمرہ عربی: سلام، جملے، گنتی۔",
    f4: "آپ کے مطابق ڈھلتا ہے", f4d: "جانچ ٹیسٹ جانی ہوئی چیزیں چھوڑ دیتا ہے۔ تیز سیکھنے والوں کو مختصر، باقیوں کو اضافی مدد۔",
    f5: "واٹس ایپ + فوری مدد", f5d: "آج کا لفظ، اسٹریک کی یاد دہانی، اور واٹس ایپ اور لائیو چیٹ پر اصل ٹیم۔",
    f6: "پکی مشق", f6d: "لفظ بنائیں، لکھائی چیکر، فلیش کارڈز، XP اور بیج۔",
    path1: "جانچ ٹیسٹ", path1d: "۲ منٹ — اپنے لیول سے شروع کریں", path2: "اسباق", path2d: "سمجھانا ← مثال ← سوال", path3: "تختی", path3d: "لکھتے دیکھیں، غلطی پکڑیں", path4: "دہرائی", path4d: "مشق، فلیش کارڈز، واٹس ایپ",
    "auth.welcome": "السلام علیکم 👋", "auth.loginSub": "پڑھائی جاری رکھنے کے لیے لاگ اِن کریں۔", "auth.createTitle": "اپنا اکاؤنٹ بنائیں", "auth.createSub": "مفت۔ اپنا استاد اور زبان منتخب کریں۔",
    "auth.name": "آپ کا نام", "auth.email": "ای میل", "auth.password": "پاس ورڈ", "auth.pwHint": "کم از کم ۸ حروف", "auth.phone": "واٹس ایپ نمبر (اختیاری)", "auth.phoneHint": "مثلاً 0300 1234567 — یاد دہانیوں اور مدد کے لیے",
    "auth.optin": "مجھے واٹس ایپ پر یاد دہانیاں اور آج کا لفظ بھیجیں", "auth.teacher": "اپنا استاد منتخب کریں", "auth.explain": "استاد سمجھائیں", "auth.create": "اکاؤنٹ بنائیں",
    "auth.forgot": "پاس ورڈ بھول گئے؟", "auth.noAccount": "نئے ہیں؟", "auth.haveAccount": "پہلے سے اکاؤنٹ ہے؟", "auth.forgotTitle": "پاس ورڈ تبدیل کریں", "auth.forgotSub": "ہم آپ کو ای میل پر لنک بھیجیں گے۔",
    "auth.sendLink": "لنک بھیجیں", "auth.newPw": "نیا پاس ورڈ", "auth.setPw": "نیا پاس ورڈ رکھیں", "auth.verifying": "ای میل کی تصدیق ہو رہی ہے…", "auth.verified": "ای میل کی تصدیق ہو گئی! ✅", "auth.pwChanged": "پاس ورڈ بدل گیا — دوبارہ لاگ اِن کریں۔",
    "auth.devLink": "ڈیو موڈ: لنک کھولیں", "auth.welcomeToast": "خوش آمدید! اکاؤنٹ کی تصدیق کے لیے ای میل دیکھیں۔", "auth.welcomeDemo": "خوش آمدید! آپ کی پیش رفت اسی ڈیوائس پر محفوظ ہوگی۔",
    "help.need": "رجسٹریشن میں مسئلہ؟", "help.chat": "لائیو چیٹ", "help.wa": "واٹس ایپ کریں", "help.form": "ہمیں پیغام بھیجیں",
    "help.title": "ہم رجسٹر کرنے میں مدد کریں گے", "help.sub": "بتائیں کیا مسئلہ ہے۔ ہماری ٹیم ای میل یا واٹس ایپ پر جواب دے گی۔", "help.contact": "ای میل یا واٹس ایپ نمبر", "help.msg": "کیا مسئلہ ہے؟",
    "help.sent": "شکریہ! آپ کا پیغام مل گیا۔ ٹیم جلد جواب دے گی۔", "help.sentWa": "شکریہ! ہم جلد واٹس ایپ پر جواب دیں گے۔",
    "dash.hi": "السلام علیکم، {name}", "dash.sub": "اپنا اسٹریک جاری رکھیں — روزانہ چند منٹ کافی ہیں۔", "dash.continue": "پڑھائی جاری رکھیں", "dash.next": "اگلا · سبق {n}",
    "dash.start": "شروع کریں", "dash.done": "کورس مکمل — ماشاءاللہ! 🎉", "dash.doneSub": "فلیش کارڈز سے اپنی عربی تازہ رکھیں۔", "dash.review": "دہرائیں",
    "dash.placeT": "کچھ عربی پہلے سے آتی ہے؟", "dash.placeD": "۲ منٹ کا جانچ ٹیسٹ دیں اور جانی ہوئی چیزیں چھوڑ دیں۔", "dash.placeB": "ٹیسٹ دیں",
    "dash.waT": "واٹس ایپ پر یاد دہانیاں", "dash.waD": "آج کا لفظ، اسٹریک کی یاد دہانی اور مدد۔", "dash.waB": "اپنا نمبر شامل کریں",
    "dash.xp14": "XP · پچھلے ۱۴ دن", "dash.mastered": "اسباق", "dash.cards": "کارڈز باقی", "dash.practice": "مشقیں", "dash.streak": "اسٹریک", "dash.badges": "بیج", "dash.recent": "حالیہ سرگرمی", "dash.none": "ابھی کچھ نہیں — پہلا سبق شروع کریں!",
    "learn.title": "آپ کا کورس", "learn.sub": "اگلا سبق کھولنے کے لیے ہر سبق مکمل کریں۔", "unit.quran": "حصہ ۱ · قرآن پڑھنا", "unit.msa": "حصہ ۳ · جدید فصیح عربی",
    "st.mastered": "مکمل", "st.available": "تیار", "st.locked": "بند", "st.placed": "ٹیسٹ سے پار", "learn.go": "سبق شروع کریں", "learn.again": "سبق دہرائیں", "learn.practice": "مشق", "learn.topic": "سبق {n}",
    "cls.course": "کورس", "cls.says": "{name} کہتے ہیں", "cls.explainIn": "سمجھائیں", "cls.another": "اسے ایک اور طرح دیکھتے ہیں", "cls.keyIdea": "اصل بات", "cls.example": "مثال", "cls.check": "چھوٹا سا سوال ✏️",
    "cls.correct": "درست", "cls.review": "دوبارہ دیکھتے ہیں", "cls.got": "سمجھ گیا ←", "cls.differently": "دوسرے انداز سے سمجھائیں", "cls.replay": "دوبارہ سنیں", "cls.listen": "سنیں", "cls.recap": "پچھلی بار کا خلاصہ 🧠", "cls.recapGo": "سمجھ گیا — چلیں ←",
    "cls.recapFrom": "{topic} سے — یہ پچھلی بار مشکل لگا تھا۔", "cls.fast": "⚡ تیز رفتار", "cls.support": "🌱 اضافی مدد", "cls.ai": "✨ AI وضاحت", "cls.thinking": "سمجھانے کا ایک نیا طریقہ سوچا جا رہا ہے…",
    "cls.captions": "📝 صرف تحریر — اس ڈیوائس پر {lang} آواز نہیں", "cls.board": "تختی", "cls.writing": "لکھائی", "cls.mistakeQ": "رکیں — پڑھنے سے پہلے… تختی پر ایک غلطی ہے۔ کیا آپ پکڑ سکتے ہیں؟", "cls.spot": "🔎 غلطی پکڑیں",
    "cls.fix": "✍️ درست کریں", "cls.fixing": "درست ہو رہا ہے…", "cls.readAll": "اب پوری تختی مل کر پڑھتے ہیں۔", "cls.finish": "سبق مکمل کریں ←", "cls.mastered": "{topic} مکمل!", "cls.score": "مہارت {score}% · {total} میں سے {first} پہلی بار درست",
    "cls.flawless": "💎 بے داغ", "cls.caught": "🔎 غلطی پکڑی +{xp} XP", "cls.xpEarned": "XP ملے", "cls.nextUp": "اگلا: مشق کریں — یا اگلے سبق پر جائیں۔", "cls.doDrills": "✍️ مشق کریں", "cls.nextTopic": "اگلا سبق ←",
    "cls.line": "سطر {n}", "cls.greatCatch": "زبردست! ", "cls.goodTry": "اچھی کوشش — غلطی سطر {n} میں ہے۔ ", "cls.letsFix": "آئیے اسے درست کریں۔", "cls.home": "ہوم",
    "dr.title": "مشق: {topic}", "dr.sub": "{n} سوال۔ ختم کرنے کے لیے سب درست کریں۔", "dr.check": "چیک کریں", "dr.clear": "صاف کریں", "dr.hint": "💡 اشارہ", "dr.right": "درست! ✅", "dr.wrong": "ابھی نہیں — دوبارہ کوشش کریں۔",
    "dr.done": "مشق مکمل! 🎉", "dr.doneSub": "{n} میں سے {right} پہلی بار درست۔", "dr.again": "دوبارہ کریں", "dr.write": "✍️ خود لکھیں", "dr.writeSub": "اس سبق کا کوئی لفظ یا جملہ لکھیں۔ چیکر عربی کی جگہ لکھے گئے اردو حروف پکڑ لیتا ہے۔",
    "dr.checkWriting": "میری لکھائی چیک کریں", "dr.corrected": "درست شکل", "dr.space": "خالی جگہ", "dr.del": "⌫", "dr.build": "ٹکڑے ترتیب سے دبائیں (دائیں سے بائیں)۔", "dr.of": "سوال {i} / {n}",
    "pl.title": "جانچ ٹیسٹ", "pl.intro": "جو آتا ہے وہ جواب دیں — یقین نہ ہو تو \"معلوم نہیں\" دبائیں۔ اندازے سے اسباق مشکل ہو جائیں گے!", "pl.start": "ٹیسٹ شروع کریں", "pl.idk": "معلوم نہیں",
    "pl.result": "آپ سبق {n} سے شروع کریں گے: {topic}", "pl.resultSub": "{tested} اسباق آپ کو آتے ہیں۔ ان کے فلیش کارڈز دہرائی میں شامل ہیں۔", "pl.fromStart": "ہم بالکل پہلے حرف سے شروع کریں گے — بہترین۔", "pl.go": "میرا سبق شروع کریں",
    "pl.done": "آپ ٹیسٹ دے چکے ہیں۔ دوبارہ دینے سے آپ صرف آگے جا سکتے ہیں۔", "pl.retake": "دوبارہ دیں",
    "fc.title": "دہرائی", "fc.sub": "وقفے سے دہرائی: کارڈز بھولنے سے ذرا پہلے واپس آتے ہیں۔", "fc.tap": "پلٹنے کے لیے دبائیں", "fc.again": "دوبارہ", "fc.hard": "مشکل", "fc.good": "ٹھیک", "fc.easy": "آسان",
    "fc.caught": "سب مکمل! ✨", "fc.caughtSub": "بعد میں آئیں — یا نئے کارڈز کے لیے سبق مکمل کریں۔", "fc.deck": "{due} باقی · کل {deck}",
    "lb.title": "درجہ بندی", "lb.sub": "XP کے لحاظ سے بہترین طلبہ۔", "lb.you": "(آپ)", "lb.rank": "آپ کا نمبر: #{rank}",
    "pr.title": "پروفائل اور ترتیبات", "pr.name": "نام", "pr.photo": "تصویر بدلیں", "pr.uiLang": "ایپ کی زبان", "pr.explain": "سمجھانے کی زبان", "pr.teacher": "استاد", "pr.wa": "واٹس ایپ",
    "pr.waOn": "یاد دہانیاں اور آج کا لفظ بھیجیں", "pr.saved": "محفوظ ہو گیا ✓", "pr.voice": "آواز", "pr.natural": "قدرتی AI آواز (Gemini)", "pr.naturalOff": "قدرتی آواز کے لیے سرور پر Gemini کی چابی چاہیے۔", "pr.mute": "استاد کی آواز بند کریں",
    "pr.speed": "بولنے کی رفتار", "pr.devVoice": "ڈیوائس کی آواز — {lang}", "pr.noVoice": "اس ڈیوائس پر {lang} آواز نہیں (تحریر دکھائی جائے گی)۔ Microsoft Edge اور Android میں اردو اور عربی آوازیں ہیں۔", "pr.test": "▶ آواز سنیں",
    "pr.support": "مدد", "pr.supportSub": "اکاؤنٹ یا ایپ کے بارے میں سوال؟",
    "chat.ask": "{name} سے پوچھیں", "chat.placeholder": "کچھ بھی پوچھیں — اردو، انگریزی یا عربی میں…", "chat.hello": "السلام علیکم! ہم {topic} پڑھ رہے ہیں۔ کچھ بھی پوچھیں۔",
    "lang.en": "انگریزی", "lang.ur": "اردو", "lang.ar": "عربی", "t.ustad": "استاد", "t.ustadha": "استانی", "t.role": "آپ کے عربی استاد", "err.title": "کچھ غلط ہو گیا",
    "lvl.up": "لیول {n}!", "lvl.sub": "آپ کا لیول بڑھ گیا۔ جاری رکھیں!", "photo.off": "ڈیمو میں تصویر اپ لوڈ بند ہے۔",
    "unit.juz": "حصہ ۲ · چھوٹی سورتیں اور تجوید", "learn.both": "سورۃ الفاتحہ کے بعد حصہ ۲ اور حصہ ۳ دونوں کھل جاتے ہیں — جس ترتیب سے چاہیں پڑھیں۔", "learn.unitLocked": "حصہ ۱ (سورۃ الفاتحہ تک) مکمل کرنے پر کھلے گا۔",
    "learn.trace": "حروف لکھنے کی مشق", "learn.certs": "اسناد",
    "tc.title": "حروف لکھنے کی مشق", "tc.sub": "ہر حرف پر انگلی یا ماؤس سے لکھیں۔ شکل کے اندر رہیں — اور نقطے مت بھولیں!", "tc.clear": "مٹائیں", "tc.check": "میرا حرف جانچیں",
    "tc.next": "اگلا حرف", "tc.prev": "پچھلا", "tc.hear": "سنیں", "tc.progress": "۲۸ میں سے {n} حروف صفائی سے لکھے", "tc.best": "بہترین {n}%",
    "tc.great": "بہت خوب لکھا — ماشاءاللہ!", "tc.good": "اچھا! تین ستاروں کے لیے ایک بار اور۔", "tc.ok": "بہتر ہو رہا ہے — تھوڑا دھیان سے لکھیں۔", "tc.try": "پورے سرمئی حرف کے اوپر لکھیں۔",
    "tc.dots": "نقطے مت بھولیں!", "tc.outside": "شکل کے اندر رہنے کی کوشش کریں۔", "tc.cover": "حرف کا زیادہ حصہ لکھیں۔", "tc.empty": "پہلے حرف لکھیں۔",
    "dash.traceT": "حروف لکھنے کی مشق کریں", "dash.traceD": "انگلی سے تمام ۲۸ حروف لکھیں اور 'خطاط' بیج حاصل کریں۔", "dash.traceB": "لکھنا شروع کریں",
    "pn.say": "خود بولیں", "pn.title": "خود بول کر دیکھیں", "pn.tap": "مائیک دبائیں، بولیں، پھر دوبارہ دبائیں۔", "pn.listening": "سن رہے ہیں… روکنے کے لیے دبائیں", "pn.checking": "آپ کے استاد سن رہے ہیں…",
    "pn.mine": "میری آواز", "pn.teacher": "استاد", "pn.again": "دوبارہ", "pn.great": "بہترین!", "pn.close": "بہت قریب!", "pn.retry": "ایک بار اور کوشش کریں", "pn.heard": "سنائی دیا",
    "pn.noMic": "یہاں مائیک دستیاب نہیں۔ استاد AI اپنے فون یا کمپیوٹر کے براؤزر میں کھولیں اور مائیک کی اجازت دیں۔", "pn.denied": "بول کر مشق کرنے کے لیے مائیک کی اجازت دیں۔",
    "pn.silent": "آواز سنائی نہیں دی — مائیک کے قریب آ کر ذرا اونچا بولیں۔", "pn.self": "دونوں سنیں۔ کیا آپ کی آواز ویسی ہی تھی؟", "pn.selfYes": "ہاں، قریب تھی!", "pn.selfNo": "ابھی نہیں",
    "pn.selfYesMsg": "ماشاءاللہ! اسے بلند آواز میں دہراتے رہیں۔", "pn.selfNoMsg": "استاد کو ایک بار اور سنیں، پھر آہستہ آہستہ دوبارہ بولیں۔", "pn.score": "اسکور",
    "ce.title": "اسناد", "ce.sub": "کسی حصے کے تمام اسباق مکمل کریں اور اس کی سند حاصل کریں۔ آپ اسے ڈاؤن لوڈ، پرنٹ یا شیئر کر سکتے ہیں۔", "ce.view": "سند دیکھیں", "ce.progress": "{total} میں سے {done} اسباق",
    "ce.needPractice": "جن اسباق کو ٹیسٹ سے پار کیا، ان کی مشق مکمل کریں: {list}", "ce.download": "تصویر ڈاؤن لوڈ کریں", "ce.print": "پرنٹ / PDF", "ce.copy": "لنک کاپی کریں", "ce.copied": "لنک کاپی ہو گیا!",
    "ce.verified": "تصدیق شدہ سند", "ce.verifiedSub": "استاد AI کی طرف سے {name} کو {date} کو جاری کی گئی۔", "ce.notFound": "اس نمبر کی کوئی سند نہیں ملی۔", "ce.newT": "سند مل گئی!", "ce.open": "میری سند کھولیں", "ce.mine": "میری اسناد", "ce.earned": "حاصل",
  },
  ar: {
    brand: "أستاذ AI", tagline: "تعلّم العربية — قراءة القرآن أولًا، ثم العربية اليومية", "nav.home": "الرئيسية", "nav.learn": "الدورة", "nav.practice": "المراجعة", "nav.ranks": "الترتيب",
    login: "دخول", start: "ابدأ مجانًا", logout: "خروج", back: "رجوع", continue: "متابعة", next: "التالي", skip: "تخطَّ", save: "حفظ", send: "إرسال", close: "إغلاق", awesome: "رائع",
    "streak.title": "سلسلة الأيام", "xp.title": "المستوى والنقاط", level: "المستوى", lv: "مستوى",
    "land.h1a": "معلّمك الخاص", "land.h1b": "للغة العربية", "land.h1c": "— بالأردية أو الإنجليزية أو العربية",
    "land.p": "أستاذ أو أستاذة ودودان يعلّمانك قراءة القرآن حرفًا حرفًا، ثم العربية اليومية. شرح بالأردية أو الإنجليزية، صوت وحركة شفاه، تمارين، بطاقات وتذكيرات على واتساب.",
    "land.cta": "ابدأ التعلّم — مجانًا", "land.have": "لديّ حساب",
    f1: "يعلّم كأستاذ حقيقي", f1d: "يشرح، ويكتب على اللوح، ويتحقق من فهمك — ويعيد الشرح بطريقة جديدة عند الحاجة.",
    f2: "مصمَّم لطلاب باكستان", f2d: "يبني على ما تعرفه من الأردية: الحركات والحروف والكلمات المشتركة — ويصحّح عادات النطق.",
    f3: "القرآن أولًا ثم الفصحى", f3d: "من الحروف الثمانية والعشرين إلى الفاتحة بمعانيها، ثم قصار السور مع التجويد — والعربية اليومية: التحية والجمل والأعداد.",
    f4: "يتكيّف معك", f4d: "اختبار تحديد المستوى يتخطى ما تعرفه. السريع يأخذ الملخص، وغيره يأخذ دعمًا إضافيًا.",
    f5: "واتساب + مساعدة مباشرة", f5d: "كلمة اليوم، وتذكير بالسلسلة، وفريق دعم حقيقي على واتساب والدردشة.",
    f6: "تمارين ترسّخ التعلّم", f6d: "تركيب الكلمات، ومدقق الكتابة، وبطاقات المراجعة المتباعدة، والنقاط والأوسمة.",
    path1: "تحديد المستوى", path1d: "دقيقتان — ابدأ من مستواك", path2: "الدروس", path2d: "شرح ← مثال ← سؤال", path3: "لوح الكتابة", path3d: "شاهد الكتابة واكتشف الخطأ", path4: "المراجعة", path4d: "تمارين وبطاقات وواتساب",
    "auth.welcome": "السلام عليكم 👋", "auth.loginSub": "سجّل الدخول لمتابعة التعلّم.", "auth.createTitle": "أنشئ حسابك", "auth.createSub": "مجانًا. اختر معلّمك ولغتك.",
    "auth.name": "اسمك", "auth.email": "البريد الإلكتروني", "auth.password": "كلمة المرور", "auth.pwHint": "٨ أحرف على الأقل", "auth.phone": "رقم واتساب (اختياري)", "auth.phoneHint": "مثل 0300 1234567 — للتذكيرات والدعم",
    "auth.optin": "أرسل لي التذكيرات وكلمة اليوم على واتساب", "auth.teacher": "اختر معلّمك", "auth.explain": "يشرح المعلّم بـ", "auth.create": "إنشاء الحساب",
    "auth.forgot": "نسيت كلمة المرور؟", "auth.noAccount": "جديد هنا؟", "auth.haveAccount": "لديك حساب؟", "auth.forgotTitle": "إعادة تعيين كلمة المرور", "auth.forgotSub": "سنرسل لك رابطًا بالبريد.",
    "auth.sendLink": "أرسل الرابط", "auth.newPw": "كلمة مرور جديدة", "auth.setPw": "احفظ كلمة المرور", "auth.verifying": "جارٍ تأكيد بريدك…", "auth.verified": "تم تأكيد البريد! ✅", "auth.pwChanged": "تم تغيير كلمة المرور — سجّل الدخول.",
    "auth.devLink": "وضع التطوير: افتح الرابط", "auth.welcomeToast": "أهلًا بك! افتح بريدك لتأكيد الحساب.", "auth.welcomeDemo": "أهلًا! يُحفظ تقدّمك على هذا الجهاز.",
    "help.need": "مشكلة في التسجيل؟", "help.chat": "دردشة مباشرة", "help.wa": "راسلنا على واتساب", "help.form": "أرسل لنا رسالة",
    "help.title": "سنساعدك على التسجيل", "help.sub": "أخبرنا بالمشكلة. سيرد فريقنا بالبريد أو واتساب.", "help.contact": "البريد أو رقم واتساب", "help.msg": "ما المشكلة؟",
    "help.sent": "شكرًا! وصلت رسالتك وسيرد فريقنا قريبًا.", "help.sentWa": "شكرًا! سنرد عليك على واتساب قريبًا.",
    "dash.hi": "السلام عليكم، {name}", "dash.sub": "حافظ على سلسلتك — دقائق قليلة يوميًا تكفي.", "dash.continue": "تابع التعلّم", "dash.next": "التالي · الدرس {n}",
    "dash.start": "ابدأ", "dash.done": "أكملت الدورة — ما شاء الله! 🎉", "dash.doneSub": "حافظ على عربيتك بالبطاقات.", "dash.review": "راجع",
    "dash.placeT": "تعرف شيئًا من العربية؟", "dash.placeD": "خذ اختبار تحديد المستوى (دقيقتان) وتخطَّ ما تعرفه.", "dash.placeB": "ابدأ الاختبار",
    "dash.waT": "تذكيرات على واتساب", "dash.waD": "كلمة اليوم وتذكير السلسلة والدعم.", "dash.waB": "أضف رقمي",
    "dash.xp14": "النقاط · آخر ١٤ يومًا", "dash.mastered": "الدروس", "dash.cards": "بطاقات مستحقة", "dash.practice": "التمارين", "dash.streak": "السلسلة", "dash.badges": "الأوسمة", "dash.recent": "النشاط الأخير", "dash.none": "لا شيء بعد — ابدأ أول درس!",
    "learn.title": "دورتك", "learn.sub": "أتقن كل درس لفتح الذي بعده.", "unit.quran": "الوحدة ١ · قراءة القرآن", "unit.msa": "الوحدة ٣ · العربية الفصحى المعاصرة",
    "st.mastered": "متقن", "st.available": "جاهز", "st.locked": "مقفل", "st.placed": "تجاوزته", "learn.go": "ابدأ الدرس", "learn.again": "راجع الدرس", "learn.practice": "تمرين", "learn.topic": "الدرس {n}",
    "cls.course": "الدورة", "cls.says": "يقول {name}", "cls.explainIn": "الشرح بـ", "cls.another": "لننظر إليها بطريقة أخرى", "cls.keyIdea": "الفكرة", "cls.example": "مثال", "cls.check": "سؤال سريع ✏️",
    "cls.correct": "صحيح", "cls.review": "لنراجع", "cls.got": "فهمت ←", "cls.differently": "اشرح بطريقة أخرى", "cls.replay": "أعد", "cls.listen": "استمع", "cls.recap": "تذكير من المرة الماضية 🧠", "cls.recapGo": "فهمت — لنبدأ ←",
    "cls.recapFrom": "من {topic} — كان صعبًا في المرة الماضية.", "cls.fast": "⚡ مسار سريع", "cls.support": "🌱 دعم إضافي", "cls.ai": "✨ شرح بالذكاء الاصطناعي", "cls.thinking": "أفكّر في طريقة جديدة للشرح…",
    "cls.captions": "📝 نص فقط — لا يوجد صوت {lang} على هذا الجهاز", "cls.board": "لوح الكتابة", "cls.writing": "الكتابة", "cls.mistakeQ": "انتظر — قبل أن نقرأ… هناك خطأ على اللوح. هل تكتشفه؟", "cls.spot": "🔎 اكتشف الخطأ",
    "cls.fix": "✍️ صحّحه", "cls.fixing": "جارٍ التصحيح…", "cls.readAll": "والآن لنقرأ اللوح كاملًا معًا.", "cls.finish": "أنهِ الدرس ←", "cls.mastered": "أتقنت {topic}!", "cls.score": "الإتقان {score}% · {first}/{total} صحيحة من أول مرة",
    "cls.flawless": "💎 بلا أخطاء", "cls.caught": "🔎 اكتشفت الخطأ +{xp}", "cls.xpEarned": "النقاط", "cls.nextUp": "التالي: تمرّن — أو انتقل إلى الدرس التالي.", "cls.doDrills": "✍️ تمارين", "cls.nextTopic": "الدرس التالي ←",
    "cls.line": "السطر {n}", "cls.greatCatch": "أحسنت! ", "cls.goodTry": "محاولة جيدة — الخطأ في السطر {n}. ", "cls.letsFix": "لنصحّحه.", "cls.home": "الرئيسية",
    "dr.title": "تمرين: {topic}", "dr.sub": "{n} أسئلة. أجب عنها كلها صحيحة لتنهي.", "dr.check": "تحقّق", "dr.clear": "امسح", "dr.hint": "💡 تلميح", "dr.right": "صحيح! ✅", "dr.wrong": "ليس بعد — حاول مرة أخرى.",
    "dr.done": "اكتمل التمرين! 🎉", "dr.doneSub": "{right}/{n} صحيحة من أول مرة.", "dr.again": "أعد المحاولة", "dr.write": "✍️ اكتب بنفسك", "dr.writeSub": "اكتب كلمة أو جملة من هذا الدرس. يكتشف المدقق الحروف الأردية المكتوبة بدل العربية.",
    "dr.checkWriting": "دقّق كتابتي", "dr.corrected": "التصحيح", "dr.space": "مسافة", "dr.del": "⌫", "dr.build": "اضغط القطع بالترتيب (من اليمين إلى اليسار).", "dr.of": "السؤال {i} من {n}",
    "pl.title": "اختبار تحديد المستوى", "pl.intro": "أجب عمّا تعرفه — واضغط \"لا أعرف\" إن لم تكن متأكدًا. التخمين يجعل الدروس أصعب!", "pl.start": "ابدأ الاختبار", "pl.idk": "لا أعرف",
    "pl.result": "ستبدأ من الدرس {n}: {topic}", "pl.resultSub": "{tested} دروس تعرفها. بطاقاتها في مراجعتك.", "pl.fromStart": "سنبدأ من الحرف الأول — ممتاز.", "pl.go": "ابدأ درسي",
    "pl.done": "أجريت الاختبار. إعادته تنقلك إلى الأمام فقط.", "pl.retake": "أعده",
    "fc.title": "المراجعة", "fc.sub": "المراجعة المتباعدة: تعود البطاقة قبيل أن تنساها.", "fc.tap": "اضغط للقلب", "fc.again": "مجددًا", "fc.hard": "صعب", "fc.good": "جيد", "fc.easy": "سهل",
    "fc.caught": "أنهيت كل شيء! ✨", "fc.caughtSub": "عد لاحقًا — أو أنهِ درسًا لإضافة بطاقات.", "fc.deck": "{due} مستحقة · {deck} في مجموعتك",
    "lb.title": "لوحة الصدارة", "lb.sub": "أفضل المتعلمين بالنقاط.", "lb.you": "(أنت)", "lb.rank": "ترتيبك: #{rank}",
    "pr.title": "الملف والإعدادات", "pr.name": "الاسم", "pr.photo": "غيّر الصورة", "pr.uiLang": "لغة التطبيق", "pr.explain": "لغة الشرح", "pr.teacher": "المعلّم", "pr.wa": "واتساب",
    "pr.waOn": "أرسل التذكيرات وكلمة اليوم", "pr.saved": "تم الحفظ ✓", "pr.voice": "الصوت", "pr.natural": "صوت طبيعي بالذكاء الاصطناعي (Gemini)", "pr.naturalOff": "الصوت الطبيعي يحتاج مفتاح Gemini على الخادم.", "pr.mute": "كتم صوت المعلّم",
    "pr.speed": "سرعة الكلام", "pr.devVoice": "صوت الجهاز — {lang}", "pr.noVoice": "لا يوجد صوت {lang} على هذا الجهاز (سيظهر النص بدلًا منه). يتضمن Microsoft Edge وأندرويد أصواتًا أردية وعربية.", "pr.test": "▶ جرّب الصوت",
    "pr.support": "الدعم", "pr.supportSub": "أسئلة عن حسابك أو التطبيق؟",
    "chat.ask": "اسأل {name}", "chat.placeholder": "اسأل أي شيء — بالأردية أو الإنجليزية أو العربية…", "chat.hello": "السلام عليكم! نحن في درس {topic}. اسألني أي شيء.",
    "lang.en": "الإنجليزية", "lang.ur": "الأردية", "lang.ar": "العربية", "t.ustad": "أستاذ", "t.ustadha": "أستاذة", "t.role": "معلّمك للعربية", "err.title": "حدث خطأ",
    "lvl.up": "المستوى {n}!", "lvl.sub": "ارتفع مستواك. استمر!", "photo.off": "رفع الصور متوقف في النسخة التجريبية.",
    "unit.juz": "الوحدة ٢ · قصار السور والتجويد", "learn.both": "بعد الفاتحة تُفتح الوحدتان ٢ و٣ معًا — ادرسهما بأي ترتيب.", "learn.unitLocked": "تُفتح بعد إكمال الوحدة ١ (حتى الفاتحة).",
    "learn.trace": "تتبّع الحروف", "learn.certs": "الشهادات",
    "tc.title": "تتبّع الحروف", "tc.sub": "تتبّع كل حرف بإصبعك أو بالفأرة. ابقَ داخل الشكل — ولا تنسَ النقاط!", "tc.clear": "امسح", "tc.check": "افحص حرفي",
    "tc.next": "الحرف التالي", "tc.prev": "السابق", "tc.hear": "استمع", "tc.progress": "{n} من ٢٨ حرفًا مكتوبة بإتقان", "tc.best": "الأفضل {n}٪",
    "tc.great": "كتابة جميلة — ما شاء الله!", "tc.good": "جيد! مرة أخرى لثلاث نجوم.", "tc.ok": "تقترب — تتبّع بعناية أكثر.", "tc.try": "تتبّع الحرف الرمادي كله.",
    "tc.dots": "لا تنسَ النقاط!", "tc.outside": "حاول أن تبقى داخل الشكل.", "tc.cover": "غطِّ جزءًا أكبر من الحرف.", "tc.empty": "تتبّع الحرف أولًا.",
    "dash.traceT": "تدرّب على كتابة الحروف", "dash.traceD": "تتبّع الحروف الثمانية والعشرين بإصبعك واحصل على وسام الخطّاط.", "dash.traceB": "ابدأ التتبّع",
    "pn.say": "انطقها", "pn.title": "انطقها بنفسك", "pn.tap": "اضغط الميكروفون، انطق، ثم اضغط مرة أخرى.", "pn.listening": "أستمع… اضغط للإيقاف", "pn.checking": "معلّمك يستمع…",
    "pn.mine": "صوتي", "pn.teacher": "المعلّم", "pn.again": "مرة أخرى", "pn.great": "ممتاز!", "pn.close": "قريب جدًا!", "pn.retry": "لنحاول مرة أخرى", "pn.heard": "سمعت",
    "pn.noMic": "الميكروفون غير متاح هنا. افتح أستاذ AI في متصفح هاتفك أو حاسوبك واسمح بالميكروفون.", "pn.denied": "اسمح بالميكروفون لتتدرّب على النطق.",
    "pn.silent": "لم أسمعك — اقترب من الميكروفون وارفع صوتك قليلًا.", "pn.self": "استمع إلى الاثنين. هل كان صوتك مثله؟", "pn.selfYes": "نعم، قريب!", "pn.selfNo": "ليس بعد",
    "pn.selfYesMsg": "ما شاء الله! استمر في نطقها بصوت عالٍ.", "pn.selfNoMsg": "استمع إلى المعلّم مرة أخرى ثم حاول ببطء.", "pn.score": "الدرجة",
    "ce.title": "الشهادات", "ce.sub": "أكمل كل دروس الوحدة لتحصل على شهادتها. يمكنك تنزيلها أو طباعتها أو مشاركتها.", "ce.view": "عرض الشهادة", "ce.progress": "{done} من {total} دروس",
    "ce.needPractice": "اجتز تمارين الدروس التي تجاوزتها في الاختبار: {list}", "ce.download": "تنزيل الصورة", "ce.print": "طباعة / PDF", "ce.copy": "نسخ الرابط", "ce.copied": "تم نسخ الرابط!",
    "ce.verified": "شهادة موثّقة", "ce.verifiedSub": "أصدرها أستاذ AI إلى {name} بتاريخ {date}.", "ce.notFound": "لم نجد شهادة بهذا الرقم.", "ce.newT": "حصلت على شهادة!", "ce.open": "افتح شهادتي", "ce.mine": "شهاداتي", "ce.earned": "حصلت عليها",
  },
};

const KEY = "ustad_lang", EKEY = "ustad_explain";
const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } };

export function lang() {
  const l = session.user?.uiLang || read(KEY) || (navigator.language || "").slice(0, 2);
  return ["en", "ur", "ar"].includes(l) ? l : "en";
}
// The teacher's explanation language: the learner's setting, else Urdu (the course is built for Pakistani students).
export function explainLang() {
  const e = session.user?.explainLang || read(EKEY) || "ur";
  return e === "ur" ? "ur" : "en";
}
export function setLang(l) { write(KEY, l); applyDir(); window.dispatchEvent(new CustomEvent("ustad:lang")); }
export function setExplainLang(e) { write(EKEY, e); }

export function t(key, vars = {}) {
  const s = D[lang()][key] ?? D.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
}
// Pick from bilingual content in the UI language ({en, ur}; Arabic UI falls back to English).
export function L(v) { if (v == null) return ""; if (typeof v === "string") return v; return v[lang()] ?? v.en ?? v.ur ?? ""; }
// Pick from bilingual content in the explanation language.
export function X(v, l = explainLang()) { if (v == null) return ""; if (typeof v === "string") return v; return v[l] ?? v.en ?? ""; }
export const teacherName = (k) => t(k === "ustadha" ? "t.ustadha" : "t.ustad");
export const isRtl = () => lang() !== "en";

export function applyDir() {
  const l = lang();
  document.documentElement.lang = l;
  document.documentElement.dir = l === "en" ? "ltr" : "rtl";
}

// Wrap Arabic in the Arabic font; Urdu content in the Urdu font when shown inside an English UI.
export const arHTML = (s, cls = "") => `<span class="ar ${cls}" lang="ar" dir="rtl">${s}</span>`;
export const langClass = (l) => (l === "ur" ? "ur" : l === "ar" ? "ar" : "en");

export function langSwitcher() {
  const l = lang();
  return `<div class="langsw" role="group" aria-label="Language">${["en", "ur", "ar"].map((x) => `<button type="button" data-l="${x}" class="${x === l ? "on" : ""}" aria-pressed="${x === l}">${x === "en" ? "EN" : x === "ur" ? "اردو" : "عربي"}</button>`).join("")}</div>`;
}
