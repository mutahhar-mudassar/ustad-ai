// n8n events, the WhatsApp bot endpoint, WhatsApp reminder lists, Chatwoot settings + identity, registration help.
// A stand-in n8n webhook records every event the app sends.
import http from "node:http";
import crypto from "node:crypto";
import { createRequire } from "node:module";

const got = []; // events received by the fake n8n
const n8n = http.createServer((req, res) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => { got.push({ secret: req.headers["x-ustad-secret"], ...JSON.parse(b) }); res.end("{}"); }); });
await new Promise((r) => n8n.listen(0, "127.0.0.1", r));
Object.assign(process.env, {
  N8N_WEBHOOK_URL: `http://127.0.0.1:${n8n.address().port}/webhook/ustad-events`, N8N_SECRET: "n8n-secret",
  ADMIN_KEY: "admin-key", BOT_KEY: "bot-key", WHATSAPP_NUMBER: "+92 300 0000000",
  CHATWOOT_BASE_URL: "https://chat.example.com/", CHATWOOT_WEBSITE_TOKEN: "web-token", CHATWOOT_HMAC_TOKEN: "hmac-secret",
  APP_URL: "https://ustad.example.com",
});
const require = createRequire(import.meta.url);
const { initStore, store } = require("../src/store");
const { createApp } = require("../src/app");
const config = require("../src/config");
await initStore();
const server = createApp().listen(0);
await new Promise((r) => server.once("listening", r));
const B = `http://127.0.0.1:${server.address().port}/api`;
let T = null, fails = 0;
const call = async (m, p, body, { tok = T, headers = {} } = {}) => { const r = await fetch(B + p, { method: m, headers: { "content-type": "application/json", ...(tok ? { authorization: "Bearer " + tok } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined }); let j = null; try { j = await r.json(); } catch {} return { s: r.status, j, h: r.headers }; };
const check = (name, cond, extra = "") => { console.log((cond ? "PASS " : "FAIL ") + name + (extra ? "  " + extra : "")); if (!cond) fails++; };
const settle = () => new Promise((r) => setTimeout(r, 150));
const last = (event) => got.filter((e) => e.event === event).at(-1);
const bot = (body, key = "bot-key") => call("POST", "/bot/whatsapp", body, { tok: null, headers: { "x-bot-key": key } });

let r = await call("GET", "/health");
check("health: automation on, Chatwoot + WhatsApp public config", r.j.features.automation && r.j.support.chatwoot.enabled && r.j.support.chatwoot.baseUrl === "https://chat.example.com" && r.j.support.whatsapp.link === "https://wa.me/923000000000");
const csp = (await fetch(B.replace("/api", "/"))).headers.get("content-security-policy") || "";
check("CSP allows the Chatwoot widget + Google Fonts", csp.includes("https://chat.example.com") && csp.includes("wss://chat.example.com") && csp.includes("fonts.gstatic.com"));

// ---- events to n8n
r = await call("POST", "/auth/register", { name: "Bilal Ahmed", email: "bilal@test.com", password: "secret123", phone: "03211234567", whatsappOptIn: true, uiLang: "ur" });
T = r.j.token; await settle();
let e = last("user.registered");
check("user.registered reaches n8n with secret header", e && e.secret === "n8n-secret" && e.data.chatId === "923211234567@c.us" && e.data.whatsappOptIn && e.data.uiLang === "ur" && e.appUrl === "https://ustad.example.com");
check("event carries no password or tokens", !JSON.stringify(e).match(/passwordHash|verifyToken/));
check("…and the Urdu welcome message ready for WhatsApp", e.data.wa?.chatId === "923211234567@c.us" && e.data.wa.text.includes("استاد AI"));
r = await call("POST", "/lessons/letters-1/complete", { firstTry: 3 }); await settle();
e = last("lesson.completed");
check("lesson.completed carries a level-up WhatsApp message", /لیول 2/.test(last("lesson.completed")?.data.wa?.text || ""));
check("lesson.completed: level-up, badges, next topic", e && e.data.levelUp && e.data.level === 2 && e.data.newBadges.some((b) => b.code === "first-lesson" && b.name.ur) && e.data.next.slug === "letters-2" && e.data.user.chatId, JSON.stringify(e?.data.newBadges.map((b) => b.code)));
r = await call("GET", "/lessons/placement/test");
await call("POST", "/lessons/placement/test", { answers: r.j.questions.map(() => -1) }); await settle();
check("placement.completed event", last("placement.completed")?.data.start.slug === "letters-1");

const r2 = await call("POST", "/auth/register", { name: "Hina", email: "hina@test.com", password: "secret123" }, { tok: null });
await settle(); const before = got.filter((x) => x.event === "whatsapp.opted_in").length;
r = await call("PATCH", "/me", { phone: "+92 333 7654321", whatsappOptIn: true }, { tok: r2.j.token }); await settle();
check("turning WhatsApp on sends whatsapp.opted_in", r.s === 200 && got.filter((x) => x.event === "whatsapp.opted_in").length === before + 1 && last("whatsapp.opted_in").data.chatId === "923337654321@c.us");
await call("PATCH", "/me", { name: "Hina Malik" }, { tok: r2.j.token }); await settle();
check("…but not again on an unrelated change", got.filter((x) => x.event === "whatsapp.opted_in").length === before + 1);

// ---- registration help (Chatwoot via n8n)
r = await call("POST", "/support/registration", { name: "Usman", contact: "0345 1112223", message: "OTP email nahi aa raha", lang: "ur" }, { tok: null }); await settle();
e = last("support.registration_help");
check("registration help → ticket + n8n event with WhatsApp chatId", r.s === 201 && r.j.ticket && r.j.whatsapp && e.data.chatId === "923451112223@c.us" && e.data.message.includes("OTP"));
check("…with an Urdu acknowledgement for WhatsApp", e.data.wa?.text.includes("رجسٹریشن"));
r = await call("POST", "/support/registration", { name: "Usman", contact: "usman@mail.com", message: "Cannot sign up" }, { tok: null }); await settle();
check("…email contact works too", r.s === 201 && r.j.whatsapp === false && last("support.registration_help").data.email === "usman@mail.com");
r = await call("POST", "/support/registration", { name: "U", contact: "nope", message: "x" }, { tok: null });
check("…bad input 400", r.s === 400);
for (let i = 0; i < 6; i++) r = await call("POST", "/support/registration", { name: "Spam", contact: "spam@mail.com", message: "hello hello" }, { tok: null });
check("…rate-limited per contact", r.s === 429);
check("help requests are stored", (await store.db.support.count({ kind: "registration" })) >= 2);

// ---- Chatwoot identity validation
r = await call("GET", "/support/identity");
const want = crypto.createHmac("sha256", "hmac-secret").update(r.j.identifier).digest("hex");
check("Chatwoot identity: HMAC of the user id + phone", r.j.identifier_hash === want && r.j.phone_number === "+923211234567" && r.j.email === "bilal@test.com");
r = await call("GET", "/support/identity", null, { tok: null });
check("identity needs login", r.s === 401);

// ---- WhatsApp bot (n8n forwards WAHA messages here)
r = await bot({ chatId: "923211234567@c.us", text: "progress" }, "wrong");
check("bot needs x-bot-key", r.s === 403);
r = await bot({ chatId: "120363000000@g.us", text: "hi" });
check("group chats are ignored", r.j.reply === null);
r = await bot({ chatId: "923211234567@c.us", text: "hi", fromMe: true });
check("own messages are ignored", r.j.reply === null);
r = await bot({ chatId: "923001110000@c.us", text: "salam" });
check("unknown number → sign-up link", r.j.linked === false && r.j.reply.includes("https://ustad.example.com/#/register"));
r = await bot({ chatId: "923001110000@c.us", text: "word" });
check("word of the day works for anyone", r.j.command === "word" && /[؀-ۿ]/.test(r.j.reply));
r = await bot({ chatId: "923211234567@c.us", text: "progress" });
check("linked student: progress in their language (Urdu)", r.j.linked && r.j.command === "progress" && r.j.reply.includes("لیول") && r.j.reply.includes("#/lesson/"), r.j.reply.split("\n")[0]);
r = await bot({ chatId: "923211234567@c.us", text: "ترقی" });
check("Urdu keyword ترقی = progress", r.j.command === "progress");
r = await bot({ chatId: "923211234567@c.us", text: "تقدم" });
check("Arabic keyword تقدم = progress, answered in Arabic", r.j.command === "progress" && r.j.reply.includes("المستوى"));
r = await bot({ chatId: "923211234567@c.us", text: "sabaq" });
check("Roman Urdu 'sabaq' = next lesson link", r.j.command === "lesson" && r.j.reply.includes("#/lesson/"));
r = await bot({ chatId: "923211234567@c.us", text: "help" }); await settle();
check("help → hand-off to a human + n8n event", r.j.handoff && last("support.whatsapp_handoff")?.data.chatId === "923211234567@c.us");
r = await bot({ chatId: "923211234567@c.us", text: "What is a shadda?" });
check("English question from an Urdu-settings student → English menu (no Gemini)", r.j.command === "ai" && r.j.lang === "en" && r.j.reply.includes("progress"));
r = await bot({ chatId: "923211234567@c.us", text: "shadda kya hota hai" });
check("Roman Urdu question → Urdu reply", r.j.lang === "ur" && r.j.reply.includes("ترقی"));
r = await bot({ chatId: "923211234567@c.us", text: "STOP" });
check("stop turns reminders off", r.j.command === "stop" && (await store.db.users.findOne({ phone: "923211234567" })).whatsappOptIn === false);
r = await bot({ chatId: "923211234567@c.us", text: "start" });
check("start turns them back on", (await store.db.users.findOne({ phone: "923211234567" })).whatsappOptIn === true);

// ---- reminder lists for n8n's scheduled workflows
const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
await store.db.users.update({ phone: "923211234567" }, { streak: { count: 4, lastActiveDate: yesterday } });
r = await call("GET", "/admin/whatsapp/reminders?kind=streak", null, { tok: null, headers: { "x-admin-key": "admin-key" } });
check("streak list: only opted-in students active yesterday, in their language", r.j.count === 1 && r.j.messages[0].chatId === "923211234567@c.us" && r.j.messages[0].text.includes("4 دن"), r.j.messages.map((m) => m.chatId).join());
r = await call("GET", "/admin/whatsapp/reminders?kind=weekly", null, { tok: null, headers: { "x-admin-key": "admin-key" } });
check("weekly list: students with activity", r.j.count === 1 && r.j.messages[0].text.includes("XP"));
r = await call("GET", "/admin/events", null, { tok: null, headers: { "x-admin-key": "admin-key" } });
check("admin can see recent events + delivery status", r.j.n8n && r.j.recent[0].delivered === "ok");

// ---- WhatsApp quiz: a daily question from n8n, answered with 1/2/3 on WhatsApp
const admin = { tok: null, headers: { "x-admin-key": "admin-key" } };
const bilal = await store.db.users.findOne({ phone: "923211234567" });
r = await call("GET", "/admin/whatsapp/quiz", null, admin);
const qm = r.j.messages.find((m) => m.chatId === "923211234567@c.us");
check("daily quiz: one question per opted-in student, in Urdu, 3 numbered choices", r.j.count === 2 && qm && qm.text.includes("آج کا عربی کوئز") && ["1️⃣", "2️⃣", "3️⃣"].every((k) => qm.text.includes(k)), qm?.text.split("\n")[2]);
r = await call("GET", "/admin/whatsapp/quiz", null, admin);
check("…asking again the same day returns the same question", r.j.messages.find((m) => m.chatId === "923211234567@c.us").text === qm.text);
let open = (await store.db.quizzes.find({ userId: bilal._id, status: "sent" }))[0];
const xp0 = (await store.db.users.findOne({ _id: bilal._id })).xp;
r = await bot({ chatId: "923211234567@c.us", text: String((open.correct % 3) + 1) });
check("wrong answer: told the right one, +2 XP for trying", r.j.quiz === "wrong" && r.j.reply.includes(`*${open.correct})`) && (await store.db.users.findOne({ _id: bilal._id })).xp === xp0 + 2, r.j.reply.split("\n")[0]);
r = await bot({ chatId: "923211234567@c.us", text: "2" });
check("a number with no open question → how to get one", r.j.quiz === "none" && r.j.reply.includes("کوئز"));
r = await bot({ chatId: "923211234567@c.us", text: "Quiz" });
check("'quiz' asks a new question on demand", r.j.quiz === "asked" && r.j.reply.includes("فوری کوئز"));
open = (await store.db.quizzes.find({ userId: bilal._id, status: "sent" }))[0];
r = await bot({ chatId: "923211234567@c.us", text: "۱۲۳"[open.correct - 1] });
check("right answer in Urdu digits: +10 XP, streak shown", r.j.quiz === "right" && r.j.reply.includes("+10 XP") && (await store.db.users.findOne({ _id: bilal._id })).xp === xp0 + 12, JSON.stringify({ q: r.j.quiz, reply: r.j.reply, xp: (await store.db.users.findOne({ _id: bilal._id })).xp - xp0 }));
for (let i = 0; i < 6; i++) r = await bot({ chatId: "923211234567@c.us", text: "quiz" });
check("on-demand quizzes are limited per day", r.j.reply.includes("کافی کوئز"));
r = await bot({ chatId: "923001110000@c.us", text: "1" });
check("unknown number sending a digit → sign-up link", r.j.linked === false && r.j.reply.includes("#/register"));

// ---- certificate → n8n event with a WhatsApp message
const Q = require("../src/data/placement.js");
const rc = await call("POST", "/auth/register", { name: "Sana Tariq", email: "sana@test.com", password: "secret123", phone: "03007778899", whatsappOptIn: true }, { tok: null });
const pt = await call("GET", "/lessons/placement/test", null, { tok: rc.j.token });
await call("POST", "/lessons/placement/test", { answers: pt.j.questions.map((q, i) => q.choices.findIndex((c) => JSON.stringify(c) === JSON.stringify(Q[i].choices[0]))) }, { tok: rc.j.token });
for (const sl of ["letters-1", "letters-2", "letters-3", "letters-4", "joining", "harakat", "sukoon-shadda", "tanween-madd", "fatiha"]) await call("POST", `/exercises/${sl}/submit`, { passed: true, testsPassed: 5 }, { tok: rc.j.token });
await settle();
e = last("certificate.issued");
check("certificate.issued → n8n with a WhatsApp message and the verify link", e && e.data.certificate.unit === "quran" && e.data.wa?.chatId === "923007778899@c.us" && e.data.wa.text.includes(e.data.certificate.code) && e.data.wa.text.includes("https://ustad.example.com/#/certificate/"), e?.data.wa?.text.split("\n")[0]);

// ---- n8n down must never break the app
config.n8n.webhookUrl = "http://127.0.0.1:1/down";
const t0 = Date.now();
r = await call("POST", "/auth/register", { name: "Zara", email: "zara@test.com", password: "secret123" }, { tok: null });
check("n8n unreachable: sign-up still works, fast", r.s === 201 && Date.now() - t0 < 2000, `${Date.now() - t0} ms`);
await settle();
r = await call("GET", "/admin/events", null, { tok: null, headers: { "x-admin-key": "admin-key" } });
check("…and the failure is visible to the admin", /failed/.test(r.j.recent[0].delivered), r.j.recent[0].delivered);

console.log(fails ? `\n${fails} FAILED` : "\nALL AUTOMATION TESTS PASSED");
server.close(); n8n.close();
process.exit(fails ? 1 : 0);
