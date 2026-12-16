// scripts/build-audio.mjs against the mock Gemini: records MP3 clips + the manifest the app reads, skips what exists,
// splits batches at the pauses (only when it's safe), waits out per-minute limits and stops politely at the daily quota.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { startMockGemini } from "./mock-gemini.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { audioKey } = await import(path.join(HERE, "../../frontend/js/audio-key.js"));
const gem = await startMockGemini();
let fails = 0;
const check = (name, cond, extra = "") => { console.log((cond ? "PASS " : "FAIL ") + name + (extra ? "  " + extra : "")); if (!cond) fails++; };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "ustad-audio-"));
function run(texts, out, extra = []) {
  const file = path.join(out, "texts.json"); fs.writeFileSync(file, JSON.stringify(texts));
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [path.join(HERE, "../scripts/build-audio.mjs"), "--texts", file, "--out", out, "--voices", "Charon", "--delay", "0", ...extra],
      { env: { ...process.env, GEMINI_API_KEY: "test-key", GEMINI_BASE_URL: gem.url, NODE_ENV: "development" } });
    let log = ""; p.stdout.on("data", (d) => (log += d)); p.stderr.on("data", (d) => (log += d));
    p.on("close", (code) => resolve({ code, log }));
  });
}
const manifest = (out) => { const src = fs.readFileSync(path.join(out, "js/audio-manifest.js"), "utf8"); return JSON.parse(src.slice(src.indexOf("{"), src.lastIndexOf("}") + 1)); };
const isMp3 = (f) => { const b = fs.readFileSync(f); return b.length > 500 && b[0] === 0xff && (b[1] & 0xe0) === 0xe0; };

// 1) single clips
let out = tmp();
const texts = ["بِسْمِ اللّٰهِ", "قُلْ هُوَ اللّٰهُ أَحَدٌ", "مَا اسْمُكَ؟"];
let r = await run(texts, out);
let m = manifest(out);
check("records one MP3 per line", r.code === 0 && texts.every((t) => isMp3(path.join(out, "audio/Charon", `${audioKey(t)}.mp3`))), r.log.split("\n").at(-2));
check("manifest lists the clips and the teacher voices", m.clips.Charon.length === 3 && texts.every((t) => m.clips.Charon.includes(audioKey(t))) && m.teachers.ustad === "Charon" && m.teachers.ustadha === "Kore");
check("Arabic style prompt: slow, clear, tajweed", gem.calls.at(-1).prompt.includes("correct tajweed") && gem.calls.at(-1).json.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName === "Charon");
const calls = gem.calls.length;
r = await run(texts, out);
check("resumable: nothing recorded twice", r.code === 0 && gem.calls.length === calls && r.log.includes("already recorded"));

// 2) batches split at the pauses
out = tmp();
const batch = ["أَعُوذُ", "بِرَبِّ النَّاسِ", "مَلِكِ النَّاسِ", "الْوَسْوَاسِ الْخَنَّاسِ"];
const before = gem.calls.length;
r = await run(batch, out, ["--batch", "4"]);
check("batch of 4 lines = 1 request, split into 4 clips", r.code === 0 && gem.calls.length === before + 1 && manifest(out).clips.Charon.length === 4 && batch.every((t) => isMp3(path.join(out, "audio/Charon", `${audioKey(t)}.mp3`))), `${gem.calls.length - before} call(s)`);

// 3) a per-minute limit is waited out
out = tmp();
r = await run(["QUOTA_MIN بَ"], out);
check("per-minute limit: waits and retries", r.code === 0 && r.log.includes("waiting") && manifest(out).clips.Charon.length === 1);

// 4) the daily quota stops the run politely; the next run carries on
out = tmp();
r = await run(["بَ", "QUOTA_DAY تَ", "ثَ"], out);
check("daily quota: stops with a 'run again tomorrow' note, keeps what was done", r.code === 0 && r.log.includes("again tomorrow") && manifest(out).clips.Charon.length === 1);
r = await run(["بَ", "ثَ"], out);
check("…and the next run records only what's missing", manifest(out).clips.Charon.length === 2 && r.log.includes("1 clip(s) to record"));

console.log(fails ? `\n${fails} FAILED` : "\nALL AUDIO TESTS PASSED");
gem.server.close();
process.exit(fails ? 1 : 0);
