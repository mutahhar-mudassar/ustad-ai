// Thin client for the Gemini REST API (text + text-to-speech). The key stays on the server.
const crypto = require("crypto");
const config = require("../config");

const enabled = () => Boolean(config.gemini.apiKey);
const err = (message, code, extra = {}) => Object.assign(new Error(message), { code, ...extra });

// Gemini wants the conversation to start with a user turn and alternate roles.
// A message may carry audio ({ mimeType, data: base64 }) — used by the pronunciation check.
function normalize(messages) {
  const out = [];
  for (const m of messages) {
    const role = m.role === "assistant" ? "model" : "user";
    if (!out.length && role === "model") continue;
    const last = out[out.length - 1];
    if (last && last.role === role && !m.audio) last.parts[0].text += `\n${m.text}`;
    else out.push({ role, parts: [{ text: m.text }] });
    if (m.audio) out[out.length - 1].parts.push({ inlineData: { mimeType: m.audio.mimeType, data: m.audio.data } });
  }
  return out;
}

async function post(model, body, timeoutMs) {
  if (!enabled()) throw err("Gemini is not configured", "NO_KEY");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${config.gemini.baseUrl}/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": config.gemini.apiKey },
      signal: controller.signal,
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw err(`Gemini error ${res.status}`, res.status === 429 ? "QUOTA" : "API", { detail: detail.slice(0, 300), body: detail.slice(0, 4000), status: res.status });
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function generate({ system, messages, maxTokens = 400, timeoutMs = 15000, json = false }) {
  const generationConfig = { maxOutputTokens: maxTokens };
  if (json) generationConfig.responseMimeType = "application/json";
  const data = await post(config.gemini.model, {
    systemInstruction: { parts: [{ text: system }] },
    contents: normalize(messages),
    generationConfig,
  }, timeoutMs);
  const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
  if (!text) throw err("Empty Gemini response", "EMPTY");
  if (!json) return text;
  try {
    return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
  } catch {
    throw err("Gemini returned invalid JSON", "BAD_JSON");
  }
}

/* ---------- text-to-speech ---------- */
// Prebuilt Gemini voices offered in the app (Charon is the default Ustad voice, Kore the Ustadha voice).
const VOICES = ["Puck", "Charon", "Orus", "Fenrir", "Zephyr", "Kore", "Aoede"];

// Gemini TTS returns raw 16-bit mono PCM; wrap it in a WAV header so browsers can decode it.
function pcmToWav(pcm, sampleRate) {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0); header.writeUInt32LE(36 + pcm.length, 4); header.write("WAVE", 8);
  header.write("fmt ", 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24); header.writeUInt32LE(sampleRate * 2, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write("data", 36); header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

// Small in-memory cache: lessons repeat the same lines, so most audio is generated once.
const cache = new Map();
const CACHE_MAX = 120;

// style: how to say it. The default suits the teacher's explanations; scripts/build-audio.mjs passes a slower,
// careful style for Arabic words and ayat.
const TEACHER_STYLE = "Say in a warm, friendly, encouraging teacher's voice";
async function speak(text, voice, style = TEACHER_STYLE) {
  const voiceName = VOICES.includes(voice) ? voice : config.gemini.ttsVoice;
  const key = crypto.createHash("sha256").update(`${voiceName}|${style}|${text}`).digest("hex");
  if (cache.has(key)) {
    const hit = cache.get(key); cache.delete(key); cache.set(key, hit); // refresh LRU position
    return { ...hit, cached: true };
  }
  const data = await post(config.gemini.ttsModel, {
    contents: [{ parts: [{ text: `${style}: ${text}` }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
    },
  }, 30000);
  const part = (data.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data);
  if (!part) throw err("No audio in Gemini response", "EMPTY");
  const rate = Number((part.inlineData.mimeType || "").match(/rate=(\d+)/)?.[1]) || 24000;
  const pcm = Buffer.from(part.inlineData.data, "base64");
  const wav = pcmToWav(pcm, rate);
  cache.set(key, { wav, pcm, rate });
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);
  return { wav, pcm, rate, cached: false };
}

module.exports = { generate, speak, enabled, VOICES, pcmToWav };
