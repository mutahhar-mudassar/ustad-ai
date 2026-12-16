#!/usr/bin/env node
// Pre-record the course's Arabic with Gemini text-to-speech — once — in each teacher's voice:
//   frontend/audio/<Voice>/<key>.mp3   +   frontend/js/audio-manifest.js (the list the app checks before speaking)
// The app then plays these clips for every Arabic word, ayah and letter name: real Arabic pronunciation on any phone,
// with no device Arabic voice and no live AI calls (so no quota used while students learn).
//
// Usage (in backend/, with GEMINI_API_KEY in .env or the environment):
//   npm run build:audio                         # both teachers' voices (Charon = Ustad, Kore = Ustadha)
//   npm run build:audio -- --voices Charon      # just one voice
//   npm run build:audio -- --dry-run            # list what would be recorded
//   npm run build:audio -- --batch 6            # experimental: several lines per request, split on the pauses
// It is resumable: clips that already exist are skipped. On the free tier the daily text-to-speech quota is small,
// so it stops politely when the quota runs out — just run it again the next day and it carries on.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
try { require("dotenv").config({ path: path.join(ROOT, "backend", ".env"), quiet: true }); } catch { /* optional */ }
const config = require("../src/config");
const gemini = require("../src/services/gemini");
const LESSONS = require("../src/data/lessons");
const { audioKey, normalizeForAudio } = await import(path.join(ROOT, "frontend/js/audio-key.js"));
const { LETTERS } = await import(path.join(ROOT, "frontend/js/letters.js"));
const lamejs = (await import("@breezystack/lamejs")).default || (await import("@breezystack/lamejs"));

/* ---------- options ---------- */
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const flag = (name) => args.includes(`--${name}`);
const VOICES = (opt("voices", `${config.gemini.voices.ustad},${config.gemini.voices.ustadha}`)).split(",").map((s) => s.trim()).filter(Boolean);
const DELAY = Number(opt("delay", 7000));
const BATCH = Math.max(1, Number(opt("batch", 1)));
const LIMIT = Number(opt("limit", Infinity));
const OUT = path.resolve(opt("out", path.join(ROOT, "frontend")));
const STYLE = "Read this Arabic aloud slowly and clearly, with full vowels and correct tajweed, like a patient Quran teacher. Read only the Arabic";
const BATCH_STYLE = "Read each of the following Arabic lines slowly and clearly, with full vowels and correct tajweed, like a patient Quran teacher. Pause for two full seconds after every line. Read only the Arabic, nothing else";

/* ---------- what to record: exactly the strings the app speaks in an Arabic voice ---------- */
const isArabic = (s) => /[ء-ي]/.test(s) && !/[ٹڈڑںےۓپچژگکیہھ]/.test(s) && !/[a-z]{3}/i.test(s);
function collect() {
  if (opt("texts")) return JSON.parse(fs.readFileSync(opt("texts"), "utf8"));
  const out = [];
  const add = (s) => { if (typeof s === "string" && isArabic(s) && normalizeForAudio(s)) out.push(s); };
  LETTERS.forEach((l) => add(l.name)); // tracing pad
  for (const t of LESSONS) {
    t.concepts.forEach((c) => { add(c.ar.replace(/[·←→≠]/g, " ")); add(c.example.ar); }); // lesson board + "Say it"
    t.cards.forEach((c) => add(c.front)); // flashcards
    t.drills.forEach((d) => { add(d.ar); add(d.show); }); // drills
    // the writing board, read line by line at the end of the lesson
    const segs = t.board.segments, lines = [];
    segs.forEach((sg, i) => { if (i === 0 || sg.ar.startsWith("\n")) lines.push(""); lines[lines.length - 1] += sg.ar.replace(/^\n/, ""); });
    lines.forEach((l) => add(l.replace(/[—·]/g, " ").trim()));
  }
  const seen = new Set();
  return out.filter((s) => { const k = audioKey(s); if (seen.has(k)) return false; seen.add(k); return true; });
}

/* ---------- audio helpers ---------- */
// 16-bit samples from a Buffer (copying when the Buffer doesn't start on an even byte).
const i16 = (pcm) => (pcm.byteOffset % 2 ? new Int16Array(Uint8Array.from(pcm).buffer) : new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2)));
function toMp3(pcm, rate) {
  const enc = new lamejs.Mp3Encoder(1, rate, 48);
  const samples = i16(pcm);
  const parts = [];
  for (let i = 0; i < samples.length; i += 1152) { const b = enc.encodeBuffer(samples.subarray(i, i + 1152)); if (b.length) parts.push(Buffer.from(b)); }
  const end = enc.flush(); if (end.length) parts.push(Buffer.from(end));
  return Buffer.concat(parts);
}

function frames(pcm, rate) {
  const s = i16(pcm), f = Math.round(rate * 0.02), n = Math.floor(s.length / f), rms = new Float64Array(n);
  for (let i = 0; i < n; i++) { let a = 0; for (let k = i * f; k < (i + 1) * f; k++) a += s[k] * s[k]; rms[i] = Math.sqrt(a / f); }
  return { s, f, rms };
}

// Trim leading/trailing silence of a single clip (keeps 120 ms of air).
function trim(pcm, rate) {
  const { f, rms } = frames(pcm, rate), peak = Math.max(...rms, 1), th = Math.max(250, peak * 0.04);
  let a = 0, b = rms.length - 1; while (a < b && rms[a] < th) a++; while (b > a && rms[b] < th) b--;
  const pad = 6; return pcm.subarray(Math.max(0, a - pad) * f * 2, Math.min(rms.length, b + 1 + pad) * f * 2);
}

// Split a batch recording into one clip per line, at the long pauses. Returns null unless the result is convincing:
// exactly one piece per line, and each piece's length in step with its text's length.
function split(pcm, rate, texts) {
  const { f, rms } = frames(pcm, rate), peak = Math.max(...rms, 1), th = Math.max(250, peak * 0.04);
  for (const gap of [0.9, 0.75, 0.6, 1.2, 0.5]) {
    const minGap = Math.round(gap / 0.02), pieces = [];
    let i = 0;
    while (i < rms.length) {
      while (i < rms.length && rms[i] < th) i++;
      if (i >= rms.length) break;
      let j = i, quiet = 0, end = i;
      while (j < rms.length && quiet < minGap) { if (rms[j] < th) quiet++; else { quiet = 0; end = j; } j++; }
      if (end - i >= 5) pieces.push([i, end]); // ignore clicks shorter than 100 ms
      i = j;
    }
    if (pieces.length !== texts.length) continue;
    const ratio = pieces.map(([a, b], k) => (b - a + 1) / Math.max(1, normalizeForAudio(texts[k]).replace(/\s/g, "").length));
    const mid = [...ratio].sort((x, y) => x - y)[Math.floor(ratio.length / 2)];
    if (ratio.some((r) => r < mid * 0.4 || r > mid * 2.5)) continue;
    return pieces.map(([a, b]) => pcm.subarray(Math.max(0, a - 6) * f * 2, Math.min(rms.length, b + 7) * f * 2));
  }
  return null;
}

/* ---------- quota-aware calls ---------- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
class DailyQuota extends Error {}
async function tts(text, voice, style) {
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await gemini.speak(text, voice, style);
      return { pcm: r.pcm, rate: r.rate };
    } catch (err) {
      if (err.code !== "QUOTA" || attempt > 5) throw err;
      const body = err.body || "";
      if (/PerDay|per day|daily/i.test(body)) throw new DailyQuota("daily quota reached");
      const wait = Number(body.match(/"retryDelay":\s*"(\d+(?:\.\d+)?)s"/)?.[1] || 60);
      console.log(`   … rate limited, waiting ${Math.ceil(wait)} s`);
      await sleep((wait + 2) * 1000);
    }
  }
}

/* ---------- manifest ---------- */
const MANIFEST = path.join(OUT, "js", "audio-manifest.js");
function readManifest() {
  try { const src = fs.readFileSync(MANIFEST, "utf8"); return JSON.parse(src.slice(src.indexOf("{"), src.lastIndexOf("}") + 1)); }
  catch { return { version: 0, ext: "mp3", teachers: {}, clips: {} }; }
}
function writeManifest(m) {
  m.version = Date.now(); m.ext = "mp3"; m.teachers = { ustad: config.gemini.voices.ustad, ustadha: config.gemini.voices.ustadha };
  for (const v of Object.keys(m.clips)) m.clips[v] = [...new Set(m.clips[v])].sort();
  fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
  fs.writeFileSync(MANIFEST, `// Recorded Arabic audio — generated by backend/scripts/build-audio.mjs (npm run build:audio). Don't edit by hand.\n// clips[voice] lists the audio keys (js/audio-key.js) that exist as audio/<voice>/<key>.mp3.\nexport default ${JSON.stringify(m)};\n`);
}

/* ---------- main ---------- */
const texts = collect();
console.log(`Ustad AI — recorded Arabic audio\n${texts.length} Arabic lines × ${VOICES.length} voice(s): ${VOICES.join(", ")} → ${path.relative(process.cwd(), OUT) || "."}/audio/`);
const manifest = readManifest();
const todo = [];
for (const voice of VOICES) {
  fs.mkdirSync(path.join(OUT, "audio", voice), { recursive: true });
  manifest.clips[voice] ||= [];
  for (const text of texts) {
    const key = audioKey(text), file = path.join(OUT, "audio", voice, `${key}.mp3`);
    if (fs.existsSync(file)) { manifest.clips[voice].push(key); continue; }
    todo.push({ voice, text, key, file });
  }
}
writeManifest(manifest);
console.log(`${todo.length} clip(s) to record${todo.length ? "" : " — everything is already recorded ✔"}`);
if (flag("dry-run")) { todo.slice(0, 15).forEach((x) => console.log(`  [${x.voice}] ${x.text}`)); process.exit(0); }
if (todo.length && !gemini.enabled()) { console.error("\nSet GEMINI_API_KEY (backend/.env) first."); process.exit(1); }

let done = 0, failed = 0;
const save = (item, pcm, rate) => {
  fs.writeFileSync(item.file, toMp3(trim(pcm, rate), rate));
  manifest.clips[item.voice].push(item.key); done++;
  if (done % 5 === 0) writeManifest(manifest);
  console.log(`  ✔ [${item.voice}] ${item.text}`);
};
try {
  for (let i = 0; i < todo.length && done < LIMIT; ) {
    const group = [];
    while (group.length < BATCH && i < todo.length && (!group.length || todo[i].voice === group[0].voice)) group.push(todo[i++]);
    if (group.length > 1) {
      const r = await tts(group.map((g) => g.text).join("\n"), group[0].voice, BATCH_STYLE);
      const pieces = split(r.pcm, r.rate, group.map((g) => g.text));
      if (pieces) { group.forEach((g, k) => save(g, pieces[k], r.rate)); await sleep(DELAY); continue; }
      console.log(`   … couldn't split that batch safely — recording its ${group.length} lines one by one`);
      await sleep(DELAY);
    }
    for (const g of group) {
      if (done >= LIMIT) break;
      try { const r = await tts(g.text, g.voice, STYLE); save(g, r.pcm, r.rate); }
      catch (err) { if (err instanceof DailyQuota) throw err; failed++; console.log(`  ✘ [${g.voice}] ${g.text} — ${err.message}`); }
      await sleep(DELAY);
    }
  }
} catch (err) {
  if (!(err instanceof DailyQuota)) { writeManifest(manifest); throw err; }
  console.log("\nThe free daily text-to-speech quota is used up for today. Run `npm run build:audio` again tomorrow — it continues where it stopped.");
}
writeManifest(manifest);
const left = todo.length - done - failed;
console.log(`\nRecorded ${done} clip(s)${failed ? `, ${failed} failed` : ""}${left > 0 ? `, ${left} still to do` : ""}. Manifest: ${path.relative(process.cwd(), MANIFEST)}`);
