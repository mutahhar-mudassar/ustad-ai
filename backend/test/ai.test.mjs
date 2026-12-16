// AI features against a mock Gemini: teacher persona (Ustad/Ustadha, Urdu/English), explanations, writing check,
// natural voice per teacher, the teacher's memory, spot-the-mistake bonus, and per-account rate limits.
import { createRequire } from "node:module";
import { startMockGemini } from "./mock-gemini.mjs";

const gem = await startMockGemini();
process.env.GEMINI_API_KEY = "test-key";
process.env.GEMINI_BASE_URL = gem.url;
const require = createRequire(import.meta.url);
const { initStore } = require("../src/store");
const { createApp } = require("../src/app");
await initStore();
const server = createApp().listen(0);
await new Promise((r) => server.once("listening", r));
const B = `http://127.0.0.1:${server.address().port}/api`;

let T = null, fails = 0;
const call = async (m, p, body, tok = T) => {
  const r = await fetch(B + p, { method: m, headers: { "content-type": "application/json", ...(tok ? { authorization: "Bearer " + tok } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const ct = r.headers.get("content-type") || "";
  return { s: r.status, j: ct.includes("json") ? await r.json() : null, buf: ct.includes("audio") ? Buffer.from(await r.arrayBuffer()) : null, h: r.headers };
};
const check = (name, cond, extra = "") => { console.log((cond ? "PASS " : "FAIL ") + name + (extra ? "  " + extra : "")); if (!cond) fails++; };
const sys = () => gem.calls.at(-1).json.systemInstruction.parts[0].text;
const voiceOf = () => gem.calls.at(-1).json.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName;

let r = await call("GET", "/health");
check("health: ai + voice on, teacher voices", r.j.features.ai && r.j.features.voice && r.j.teacherVoices.ustad === "Charon" && r.j.teacherVoices.ustadha === "Kore");
r = await call("POST", "/auth/register", { name: "Ayesha Khan", email: "ayesha@test.com", password: "secret123", teacher: "ustadha", explainLang: "ur" });
T = r.j.token;

// --- memory + spot-the-mistake bonus ---
r = await call("GET", "/lessons/letters-1");
check("first lesson: greeting data, no recap", r.j.learner.firstName === "Ayesha" && r.j.learner.returning === false && r.j.recap === null);
r = await call("POST", "/lessons/letters-1/complete", { firstTry: 2, struggled: ["jeem-family"], bugCaught: true });
check("mistake caught gives +15 XP bonus", r.j.bugBonus === 15 && r.j.xpGained === 100 + 40 + 15, `xp=${r.j.xpGained}`);
r = await call("GET", "/lessons/letters-2");
check("next lesson opens with a recap of the tricky concept", r.j.recap?.conceptId === "jeem-family" && r.j.recap.name.ur && r.j.recap.ar && r.j.learner.returning, r.j.recap?.name?.en);
r = await call("POST", "/lessons/letters-2/complete", { firstTry: 3, recapped: "letters-1:jeem-family" });
check("recapped spot is cleared", r.j.weakSpots === 0 && r.j.bugBonus === 0);

// --- Gemini text features ---
r = await call("POST", "/tutor/chat", { slug: "letters-1", conceptId: "urdu-mixups", message: "ث aur س mein kya farq hai?", profile: "support" });
check("chat uses Gemini", r.j.source === "gemini" && r.j.reply.startsWith("Mock Ustad"));
check("persona: Ustadha, Urdu with feminine verbs, harakat rule, concept + profile", /Ustadha/.test(sys()) && /Urdu script/.test(sys()) && /بتاتی ہوں/.test(sys()) && /harakat/.test(sys()) && /Sounds Urdu speakers mix up/.test(sys()) && /struggling/.test(sys()));
check("persona has the Quran-accuracy rule", /Quote the Quran exactly/.test(sys()));
r = await call("POST", "/tutor/chat", { slug: "letters-1", message: "hello", lang: "en", teacher: "ustad" });
check("English + Ustad on request", /simple, friendly English/.test(sys()) && /Ustad, a warm, patient male/.test(sys()));
check("API key sent as header", gem.calls.at(-1).key === "test-key");
r = await call("POST", "/tutor/explain", { slug: "letters-1", conceptId: "ba-family", seen: ["old one"] });
check("AI explanation", r.j.source === "gemini" && r.j.text);
r = await call("POST", "/tutor/hint", { slug: "letters-1", drill: 4 });
check("AI drill hint mentions the drill", r.j.source === "gemini" && /Build the word/.test(gem.calls.at(-1).prompt));

// --- writing check ---
r = await call("POST", "/tutor/check", { slug: "letters-1", text: "ھذا کتاب", goal: "this is a book" });
check("check via Gemini JSON mode", r.j.source === "gemini" && gem.calls.at(-1).json.generationConfig.responseMimeType === "application/json");
check("check returns correction + only valid comments", r.j.corrected === "هٰذَا كِتَابٌ" && r.j.comments.length === 2, JSON.stringify(r.j.comments.map((c) => c.kind)));
r = await call("POST", "/tutor/check", { slug: "letters-1", text: "FAIL کتاب" });
check("check falls back offline when Gemini errors", r.j.source === "offline" && r.j.corrected === "FAIL كتاب");

// --- natural voice per teacher ---
r = await call("POST", "/tutor/speak", { text: "السَّلَامُ عَلَيْكُمْ" });
check("speak returns a WAV file", r.s === 200 && r.h.get("content-type") === "audio/wav" && r.buf.subarray(0, 4).toString() === "RIFF");
check("Ustadha speaks with Kore", voiceOf() === "Kore" && r.h.get("x-tts-cache") === "miss");
const before = gem.calls.length;
r = await call("POST", "/tutor/speak", { text: "السَّلَامُ عَلَيْكُمْ" });
check("repeat line served from cache", r.h.get("x-tts-cache") === "hit" && gem.calls.length === before);
await call("POST", "/tutor/speak", { text: "بَ بِ بُ", teacher: "ustad" });
check("Ustad speaks with Charon", voiceOf() === "Charon");
await call("POST", "/tutor/speak", { text: "Bad voice", voice: "<script>" });
check("unknown voice falls back to the teacher voice", voiceOf() === "Kore");
r = await call("POST", "/tutor/speak", { text: "FAIL please" });
check("TTS failure returns 503 so the browser voice takes over", r.s === 503);
r = await call("POST", "/tutor/speak", { text: "hi" }, null);
check("speak needs login", r.s === 401);

// --- pronunciation check (Gemini listens to a WAV recording) ---
const wav = (() => { const n = 16000, b = Buffer.alloc(44 + n * 2); b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVE", 8); b.write("fmt ", 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(16000, 24); b.writeUInt32LE(32000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(i / 8) * 9000), 44 + i * 2); return b.toString("base64"); })();
r = await call("GET", "/health");
check("health: pronunciation check on", r.j.features.pronounce === true);
r = await call("POST", "/tutor/pronounce", { target: "ثَلَاثَة", translit: "thalātha", audio: wav, lang: "ur" });
const pr = gem.calls.at(-1);
check("pronounce: audio sent to Gemini as inline WAV + JSON mode", pr.json.contents[0].parts.some((p) => p.inlineData?.mimeType === "audio/wav" && p.inlineData.data === wav) && pr.json.generationConfig.responseMimeType === "application/json");
check("pronounce: prompt targets Urdu-speaker mistakes, tips in Urdu", /ث said as س/.test(sys()) && /Urdu script/.test(pr.prompt) && pr.prompt.includes("Target: ثَلَاثَة (thalātha)"));
check("pronounce: score, verdict, heard and at most 2 tips; no XP for 'retry'", r.s === 200 && r.j.score === 58 && r.j.verdict === "retry" && r.j.heard && r.j.tips.length === 2 && r.j.xpGained === 0, JSON.stringify(r.j).slice(0, 120));
r = await call("POST", "/tutor/pronounce", { target: "بِسْمِ", audio: wav });
check("pronounce: 'great' earns 5 XP", r.j.verdict === "great" && r.j.xpGained === 5);
for (let i = 0; i < 10; i++) r = await call("POST", "/tutor/pronounce", { target: "بِسْمِ", audio: wav });
check("pronounce: XP capped at 10 a day", r.j.verdict === "great" && r.j.xpGained === 0);
r = await call("POST", "/tutor/pronounce", { target: "hello", audio: wav });
check("pronounce: target must be Arabic", r.s === 400);
r = await call("POST", "/tutor/pronounce", { target: "بِسْمِ", audio: Buffer.from("not a wav file at all").toString("base64") });
check("pronounce: rejects non-WAV audio", r.s === 400);
r = await call("POST", "/tutor/pronounce", { target: "بِسْمِ", audio: "A".repeat(650 * 1024) });
check("pronounce: rejects long recordings", r.s === 400 || r.s === 413, String(r.s));
r = await call("POST", "/tutor/pronounce", { target: "بِسْمِ", audio: wav }, null);
check("pronounce needs login", r.s === 401);
check("persona knows Unit 2 (short surahs + tajweed)", /short surahs/.test((await call("POST", "/tutor/chat", { slug: "letters-1", message: "hi" }), sys())));

// --- per-account login limits (works behind a shared proxy IP) ---
let blocked = 0;
for (let i = 0; i < 32; i++) { const x = await call("POST", "/auth/login", { email: `user${i}@test.com`, password: "nope" }, null); if (x.s === 429) blocked++; }
check("32 different students from one IP are not locked out", blocked === 0);
let last;
for (let i = 0; i < 31; i++) last = await call("POST", "/auth/login", { email: "victim@test.com", password: "guess" + i }, null);
check("31 wrong passwords on one account are blocked", last.s === 429);

console.log(fails ? `\n${fails} FAILED` : "\nALL AI TESTS PASSED");
server.close(); gem.server.close();
process.exit(fails ? 1 : 0);
