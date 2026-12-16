// The animated teacher — Ustad or Ustadha: lip-sync (English, Urdu and Arabic letters + harakat), blinking eyelids,
// gaze, brows, explaining gestures, a nod, pointing, a marker pen for the board, a hand-held card, and the voice engine.
import { API_BASE } from "./config.js";
import { session, api } from "./api.js";
import AUDIO from "./audio-manifest.js";
import { audioKey } from "./audio-key.js";

const PREFS_KEY = "ustad_voice";
const DEFAULTS = { muted: false, rate: 0.95, natural: true, voices: {} }; // voices: { en: voiceURI, ur: voiceURI, ar: voiceURI }
export const voicePrefs = {
  get() { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(PREFS_KEY)) }; } catch { return { ...DEFAULTS }; } },
  set(p) { try { localStorage.setItem(PREFS_KEY, JSON.stringify({ ...this.get(), ...p })); } catch { /* storage blocked */ } },
};

const LANG_RE = { en: /^en/i, ur: /^ur/i, ar: /^ar/i };
export function voicesFor(lang) {
  if (!("speechSynthesis" in window)) return [];
  return speechSynthesis.getVoices().filter((v) => LANG_RE[lang]?.test(v.lang));
}
if ("speechSynthesis" in window) speechSynthesis.getVoices(); // start loading the list early

/* ================= the two characters ================= */
const PALETTE = {
  ustad: { skin: ["#e6b48c", "#c98d64"], cheek: "#e98f7a", brow: "#2b201b", lid: "#b97c57", lip: "#9c4b3d" },
  ustadha: { skin: ["#f2c9a6", "#dca27c"], cheek: "#f08f88", brow: "#3a2a24", lid: "#c88a66", lip: "#b5505a" },
};

function face(k) {
  const p = PALETTE[k];
  return `
    <path d="M70 126 C70 76 96 52 130 52 C164 52 190 76 190 126 C190 168 168 198 130 203 C92 198 70 168 70 126 Z" fill="url(#${k}-skin)"/>
    <ellipse cx="116" cy="84" rx="34" ry="16" fill="#fff" opacity=".13"/>
    <ellipse cx="94" cy="150" rx="13" ry="8" fill="${p.cheek}" opacity=".32"/><ellipse cx="166" cy="150" rx="13" ry="8" fill="${p.cheek}" opacity=".32"/>
    <g data-r="eyes">
      <ellipse cx="103" cy="122" rx="10.5" ry="11.5" fill="#fff"/><ellipse cx="157" cy="122" rx="10.5" ry="11.5" fill="#fff"/>
      <g data-r="gaze">
        <circle cx="103" cy="123" r="6.4" fill="#5a3b26"/><circle cx="157" cy="123" r="6.4" fill="#5a3b26"/>
        <circle cx="103" cy="123" r="3.3" fill="#1d1410"/><circle cx="157" cy="123" r="3.3" fill="#1d1410"/>
        <circle cx="105.4" cy="120.2" r="2" fill="#fff"/><circle cx="159.4" cy="120.2" r="2" fill="#fff"/>
        <circle cx="101" cy="126" r=".9" fill="#fff" opacity=".7"/><circle cx="155" cy="126" r=".9" fill="#fff" opacity=".7"/>
      </g>
      <path d="M92 116 Q103 106 114 116" stroke="${p.lid}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M146 116 Q157 106 168 116" stroke="${p.lid}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      ${k === "ustadha" ? `<g stroke="#2a1d18" stroke-width="2" stroke-linecap="round"><path d="M93 115 L89 111"/><path d="M96 112 L93 107"/><path d="M167 115 L171 111"/><path d="M164 112 L167 107"/></g>` : ""}
    </g>
    <g data-r="lids" style="opacity:0">
      <path d="M91 122 Q103 105 115 122 Z" fill="url(#${k}-skin)"/><path d="M145 122 Q157 105 169 122 Z" fill="url(#${k}-skin)"/>
      <path d="M92 122 Q103 128 114 122" stroke="${p.lid}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M146 122 Q157 128 168 122" stroke="${p.lid}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    </g>
    <g data-r="brows">
      <path d="M90 101 Q103 ${k === "ustad" ? 92 : 94} 117 99" stroke="${p.brow}" stroke-width="${k === "ustad" ? 5 : 3.6}" fill="none" stroke-linecap="round"/>
      <path d="M143 99 Q157 ${k === "ustad" ? 92 : 94} 170 101" stroke="${p.brow}" stroke-width="${k === "ustad" ? 5 : 3.6}" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M131 132 Q127 146 124 150 Q130 154 136 150" stroke="#000" stroke-opacity=".16" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}

function mouth(k) {
  const p = PALETTE[k];
  return `
    <path data-r="smile" d="M113 168 Q130 182 147 168" stroke="${p.lip}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g data-r="talk" style="opacity:0">
      <ellipse data-r="talkShape" cx="130" cy="170" rx="13" ry="4" fill="#6e2c26"/>
      <rect data-r="teeth" x="120" y="164" width="20" height="3.5" rx="1.6" fill="#fff" style="opacity:0"/>
      <ellipse data-r="tongue" cx="130" cy="176" rx="7" ry="2.4" fill="#f08a80" opacity=".8"/>
    </g>`;
}

const SVGS = {
  ustad: `
<svg class="toon" viewBox="0 0 260 300" role="img" aria-label="Ustad, your Arabic teacher">
  <defs>
    <radialGradient id="ustad-skin" cx="44%" cy="36%" r="74%"><stop offset="0" stop-color="${PALETTE.ustad.skin[0]}"/><stop offset="1" stop-color="${PALETTE.ustad.skin[1]}"/></radialGradient>
    <linearGradient id="ustad-vest" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b7262"/><stop offset="1" stop-color="#0d4f44"/></linearGradient>
    <linearGradient id="ustad-beard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3629"/><stop offset="1" stop-color="#2e211b"/></linearGradient>
  </defs>
  <ellipse cx="130" cy="292" rx="80" ry="10" fill="#000" opacity=".08"/>
  <path d="M40 300 C40 240 84 214 130 214 C176 214 220 240 220 300 Z" fill="#f6f1e7"/>
  <path d="M40 300 C40 244 72 222 104 216 L130 262 L156 216 C188 222 220 244 220 300 Z" fill="url(#ustad-vest)"/>
  <g fill="#e0a43a"><circle cx="130" cy="272" r="2.6"/><circle cx="130" cy="286" r="2.6"/></g>
  <path d="M112 212 Q130 222 148 212 L146 226 Q130 234 114 226 Z" fill="#fbf8f1"/>
  <rect x="117" y="194" width="26" height="24" rx="11" fill="${PALETTE.ustad.skin[1]}"/>
  <g data-r="arms">
    <path data-r="foreL" stroke="#f6f1e7" stroke-width="19" fill="none" stroke-linecap="round"/>
    <circle data-r="handL" r="11" fill="${PALETTE.ustad.skin[0]}"/>
    <path data-r="foreR" stroke="#f6f1e7" stroke-width="19" fill="none" stroke-linecap="round"/>
    <circle data-r="handR" r="11" fill="${PALETTE.ustad.skin[0]}"/>
    <path data-r="finger" stroke="${PALETTE.ustad.skin[0]}" stroke-width="6" fill="none" stroke-linecap="round" style="opacity:0"/>
    <g data-r="pen" style="opacity:0"><rect x="-3.5" y="-24" width="7" height="26" rx="2.5" fill="#0d4f44"/><rect x="-3.5" y="-24" width="7" height="6" rx="2" fill="#e0a43a"/><path d="M-2.5 2 L0 8 L2.5 2 Z" fill="#1d2b2a"/></g>
  </g>
  <g data-r="head">
    <ellipse cx="70" cy="132" rx="9" ry="13" fill="url(#ustad-skin)"/><ellipse cx="190" cy="132" rx="9" ry="13" fill="url(#ustad-skin)"/>
    ${face("ustad")}
    <path d="M72 104 C70 116 72 128 76 136 L84 132 C80 122 80 112 82 104 Z" fill="#2b201b"/><path d="M188 104 C190 116 188 128 184 136 L176 132 C180 122 180 112 178 104 Z" fill="#2b201b"/>
    <path d="M75 130 C76 166 94 196 130 205 C166 196 184 166 185 130 C180 148 172 157 162 159 C154 171 143 178 130 178 C117 178 106 171 98 159 C88 157 80 148 75 130 Z" fill="url(#ustad-beard)"/>
    ${mouth("ustad")}
    <path d="M109 161 C117 154 125 156 130 159 C135 156 143 154 151 161 C143 164 136 163 130 161 C124 163 117 164 109 161 Z" fill="#2b201b"/>
    <path d="M70 102 C70 60 96 40 130 40 C164 40 190 60 190 102 C170 93 150 90 130 90 C110 90 90 93 70 102 Z" fill="#fbfaf5" stroke="#e7e1d3" stroke-width="1.5"/>
    <path d="M71 99 C90 91 110 88 130 88 C150 88 170 91 189 99" stroke="#1b7262" stroke-width="3" fill="none"/>
    <g fill="#e0a43a">${[84, 98, 114, 130, 146, 162, 176].map((x) => `<rect x="${x - 2}" y="${x < 100 || x > 160 ? 91 : 86}" width="4" height="4" transform="rotate(45 ${x} ${x < 100 || x > 160 ? 93 : 88})"/>`).join("")}</g>
    <path d="M100 56 C112 48 148 48 160 56" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
  </g>
</svg>`,
  ustadha: `
<svg class="toon" viewBox="0 0 260 300" role="img" aria-label="Ustadha, your Arabic teacher">
  <defs>
    <radialGradient id="ustadha-skin" cx="44%" cy="36%" r="74%"><stop offset="0" stop-color="${PALETTE.ustadha.skin[0]}"/><stop offset="1" stop-color="${PALETTE.ustadha.skin[1]}"/></radialGradient>
    <linearGradient id="ustadha-hijab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d08a99"/><stop offset="1" stop-color="#b06b7c"/></linearGradient>
    <linearGradient id="ustadha-abaya" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4b6e"/><stop offset="1" stop-color="#43375a"/></linearGradient>
  </defs>
  <ellipse cx="130" cy="292" rx="80" ry="10" fill="#000" opacity=".08"/>
  <path d="M38 300 C38 238 82 212 130 212 C178 212 222 238 222 300 Z" fill="url(#ustadha-abaya)"/>
  <path d="M58 300 C62 250 88 220 130 214 C172 220 198 250 202 300 Z" fill="url(#ustadha-hijab)"/>
  <path d="M96 238 Q130 262 164 238" stroke="#9c5a6b" stroke-width="2.5" fill="none" opacity=".6"/>
  <g data-r="arms">
    <path data-r="foreL" stroke="#4f4264" stroke-width="19" fill="none" stroke-linecap="round"/>
    <circle data-r="handL" r="11" fill="${PALETTE.ustadha.skin[0]}"/>
    <path data-r="foreR" stroke="#4f4264" stroke-width="19" fill="none" stroke-linecap="round"/>
    <circle data-r="handR" r="11" fill="${PALETTE.ustadha.skin[0]}"/>
    <path data-r="finger" stroke="${PALETTE.ustadha.skin[0]}" stroke-width="6" fill="none" stroke-linecap="round" style="opacity:0"/>
    <g data-r="pen" style="opacity:0"><rect x="-3.5" y="-24" width="7" height="26" rx="2.5" fill="#9c4f63"/><rect x="-3.5" y="-24" width="7" height="6" rx="2" fill="#e0a43a"/><path d="M-2.5 2 L0 8 L2.5 2 Z" fill="#2a1d24"/></g>
  </g>
  <g data-r="head">
    <path d="M52 132 C52 62 90 32 130 32 C170 32 208 62 208 132 C208 176 196 204 178 222 L82 222 C64 204 52 176 52 132 Z" fill="url(#ustadha-hijab)"/>
    ${face("ustadha")}
    ${mouth("ustadha")}
    <path d="M62 130 C62 66 96 42 130 42 C164 42 198 66 198 130 L189 130 C187 96 166 74 130 74 C94 74 73 96 71 130 Z" fill="url(#ustadha-hijab)"/>
    <path d="M71 132 C73 176 98 206 130 210 C162 206 187 176 189 132 L198 140 C197 190 168 224 130 228 C92 224 63 190 62 140 Z" fill="url(#ustadha-hijab)"/>
    <path d="M76 116 C80 90 102 76 130 76 C158 76 180 90 184 116" stroke="#f3c3cc" stroke-width="2" fill="none" opacity=".7"/>
    <path d="M66 150 C70 186 96 214 130 218" stroke="#9c5a6b" stroke-width="2" fill="none" opacity=".55"/>
    <circle cx="186" cy="176" r="4.2" fill="#e0a43a"/><circle cx="186" cy="176" r="1.6" fill="#fff6dd"/>
  </g>
</svg>`,
};

/* ================= lip shapes =================
   o = jaw open, w = width, r = round/pucker, t = teeth. Works for English letters, Arabic/Urdu letters and harakat. */
const VIS = {
  rest: { o: .08, w: .55, r: 0, t: 0 }, A: { o: 1, w: .6, r: 0, t: .25 }, E: { o: .45, w: 1, r: 0, t: .45 },
  I: { o: .3, w: 1, r: 0, t: .5 }, O: { o: .7, w: .25, r: .75, t: 0 }, U: { o: .32, w: .05, r: 1, t: 0 },
  M: { o: .02, w: .6, r: 0, t: 0 }, F: { o: .18, w: .85, r: 0, t: 1 }, L: { o: .45, w: .85, r: 0, t: .5 },
  S: { o: .24, w: 1, r: 0, t: .6 }, C: { o: .32, w: .7, r: .15, t: .3 }, H: { o: .62, w: .6, r: 0, t: .15 },
};
const ARABIC_VIS = {};
for (const [chars, v] of [["اآأإىَٰ", "A"], ["يیِٕ", "I"], ["وؤُ", "U"], ["ے", "E"], ["بمپ", "M"], ["ف", "F"], ["ثذظ", "F"],
  ["تطدضنلرڑٹڈ", "L"], ["سشصزژجچ", "S"], ["عحهہھخغءئ", "H"], ["قكکگ", "C"], ["ة", "A"]]) for (const ch of chars) ARABIC_VIS[ch] = v;
function letterVis(ch) {
  if (ARABIC_VIS[ch]) return ARABIC_VIS[ch];
  if (ch === "a") return "A"; if (ch === "e") return "E"; if ("iy".includes(ch)) return "I"; if ("or".includes(ch)) return "O";
  if ("uw".includes(ch)) return "U"; if ("mbp".includes(ch)) return "M"; if ("fv".includes(ch)) return "F";
  if ("ltdn".includes(ch)) return "L"; if ("szcjg".includes(ch)) return "S"; if (ch === "h") return "H"; return "C";
}
const SPEAKABLE = /[a-zء-يَ-ِٰٹ-ۓ]/;
function wordVisemes(word) {
  const out = [];
  for (const ch of word.toLowerCase()) { if (!SPEAKABLE.test(ch)) continue; const v = letterVis(ch); if (out[out.length - 1] !== v) out.push(v); }
  return out.length ? out : ["C"];
}
const lettersOf = (text) => [...text.toLowerCase()].filter((ch) => SPEAKABLE.test(ch));
const MOODBROW = { neutral: .12, curious: .55, happy: .5, concern: -.25 };
const SMILE = { neutral: "M113 168 Q130 182 147 168", happy: "M108 165 Q130 192 152 165", concern: "M116 177 Q130 168 144 177", curious: "M115 168 Q130 179 145 168" };
const lerp = (a, b, t) => a + (b - a) * t;

/* ================= voice engine =================
   0) Recorded Arabic: clips made once with `npm run build:audio` (audio/<voice>/<key>.mp3) — no network AI, no quota.
   1) Natural voice: Gemini TTS (/api/tutor/speak) in the teacher's own voice — speaks Urdu, Arabic and English.
   2) Browser voice in the right language (ur / ar / en), when the device has one.
   3) Captions only: if there is no voice for that language, the teacher still "talks" for the right length of time
      and the words show on screen, so the lesson never stalls. */
let audioCtx = null;
function ctx() {
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}

// Pen-on-board scratch, for the writing sessions.
export function penSound() {
  if (voicePrefs.get().muted) return;
  try {
    const c = ctx(), t = c.currentTime, dur = .09;
    const buf = c.createBuffer(1, Math.round(c.sampleRate * dur), c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "bandpass"; f.frequency.value = 2400 + Math.random() * 1400; f.Q.value = .9;
    g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    src.buffer = buf; src.connect(f).connect(g).connect(c.destination); src.start(t);
  } catch { /* audio unavailable */ }
}

let features = null;
const featuresReady = api("/health").then((j) => { features = j; }).catch(() => { features = {}; });
export async function voiceFeatures() { await featuresReady; return features || {}; }

let naturalBlockedUntil = 0;
let current = null;
let teacherKind = "ustad";
export function setTeacherKind(k) { teacherKind = k === "ustadha" ? "ustadha" : "ustad"; }

export function stopSpeaking() {
  const c = current; current = null;
  c?.stop();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}

// Which language a line is in: Urdu-only letters → ur, other Arabic script → ar, otherwise en.
export function langOfText(text) {
  if (/[ٹڈڑںےۓپچژگکیہھ]/.test(text)) return "ur";
  if (/[؀-ۿ]/.test(text) && !/[a-z]{3}/i.test(text)) return "ar";
  return "en";
}

function pickBrowserVoice(lang) {
  const chosen = voicePrefs.get().voices?.[lang];
  const list = voicesFor(lang);
  return list.find((v) => v.voiceURI === chosen) || (lang === "ur" ? list.find((v) => /PK/i.test(v.lang)) : null) || (lang === "ar" ? list.find((v) => /SA/i.test(v.lang)) : null) || list[0] || null;
}

// hooks: onStart, onEnd, onBoundary(charIndex, elapsedMs, text), onAudio({ analyser, start, duration, ctx, text }), onEngine(name)
export async function speak(text, hooks = {}, opts = {}) {
  stopSpeaking();
  const prefs = voicePrefs.get();
  const clean = String(text || "").replace(/[`*_]/g, "").replace(/\s*[→←]\s*/g, "، ").replace(/\s+/g, " ").trim();
  const lang = opts.lang || langOfText(clean);
  if (prefs.muted || !clean) { hooks.onEnd?.(); return { engine: "none" }; }
  const job = { cancelled: false, stop() { this.cancelled = true; } };
  current = job;

  // 0) A recorded clip of this exact Arabic line, in this teacher's voice.
  const clipVoice = lang === "ar" ? AUDIO.teachers?.[teacherKind] : null;
  if (clipVoice && CLIPS[clipVoice]?.has(audioKey(clean))) {
    try {
      const res = await fetch(new URL(`../audio/${clipVoice}/${audioKey(clean)}.${AUDIO.ext || "mp3"}`, import.meta.url));
      if (!res.ok) throw new Error(`clip ${res.status}`);
      const buf = await res.arrayBuffer();
      if (job.cancelled) return { engine: "cancelled" };
      return await playBuffer(buf, job, hooks, prefs, clean, "recorded");
    } catch {
      if (job.cancelled) return { engine: "cancelled" };
    }
  }

  if (prefs.natural !== false && session.token && Date.now() > naturalBlockedUntil) {
    const f = await voiceFeatures();
    if (job.cancelled) return { engine: "cancelled" };
    if (f.features?.voice) {
      try {
        const abort = new AbortController();
        job.stop = () => { job.cancelled = true; abort.abort(); };
        const res = await fetch(`${API_BASE}/api/tutor/speak`, {
          method: "POST", signal: abort.signal,
          headers: { "content-type": "application/json", authorization: `Bearer ${session.token}` },
          body: JSON.stringify({ text: clean.slice(0, 600), teacher: teacherKind }),
        });
        if (!res.ok) { naturalBlockedUntil = Date.now() + (res.status === 429 ? 10 : 3) * 60000; throw new Error(`speak ${res.status}`); }
        const buf = await res.arrayBuffer();
        if (job.cancelled) return { engine: "cancelled" };
        return await playBuffer(buf, job, hooks, prefs, clean, "natural");
      } catch {
        if (job.cancelled) return { engine: "cancelled" };
      }
    }
  }

  const voice = "speechSynthesis" in window ? pickBrowserVoice(lang) : null;
  if (!voice) return captionsOnly(clean, job, hooks, prefs, lang);
  const u = new SpeechSynthesisUtterance(clean);
  u.voice = voice; u.lang = voice.lang;
  u.rate = prefs.rate || 1; u.pitch = teacherKind === "ustadha" ? 1.1 : .95;
  let ended = false, started = false;
  const finish = () => { if (ended) return; ended = true; if (current === job) current = null; hooks.onEnd?.(); };
  u.onstart = () => { started = true; hooks.onStart?.(); };
  u.onend = u.onerror = finish;
  u.onboundary = (e) => { if (!e.name || e.name === "word") hooks.onBoundary?.(e.charIndex, e.elapsedTime, clean); };
  job.stop = () => { job.cancelled = true; speechSynthesis.cancel(); finish(); };
  speechSynthesis.speak(u);
  hooks.onEngine?.("browser");
  // Some browsers never start a voice they listed; don't leave the lesson hanging.
  setTimeout(() => { if (!started && !ended && !job.cancelled) { speechSynthesis.cancel(); ended = true; captionsOnly(clean, job, hooks, prefs, lang); } }, 2500);
  return { engine: "browser" };
}

const CLIPS = Object.fromEntries(Object.entries(AUDIO.clips || {}).map(([voice, keys]) => [voice, new Set(keys)]));
export const hasRecordedAudio = () => Object.values(CLIPS).some((set) => set.size > 0);

// Play decoded audio through an analyser, so the mouth can follow the real loudness (lip-sync).
async function playBuffer(buf, job, hooks, prefs, clean, engine) {
  const c = ctx();
  const audio = await c.decodeAudioData(buf);
  if (job.cancelled) return { engine: "cancelled" };
  const src = c.createBufferSource(), analyser = c.createAnalyser();
  analyser.fftSize = 512; src.buffer = audio;
  src.playbackRate.value = Math.min(1.25, Math.max(.8, prefs.rate || 1));
  src.connect(analyser); analyser.connect(c.destination);
  let ended = false;
  const finish = () => { if (ended) return; ended = true; if (current === job) current = null; hooks.onEnd?.(); };
  job.stop = () => { job.cancelled = true; try { src.stop(); } catch { /* not started */ } finish(); };
  src.onended = finish;
  const start = c.currentTime;
  src.start();
  hooks.onEngine?.(engine);
  hooks.onAudio?.({ analyser, start, duration: audio.duration / src.playbackRate.value, ctx: c, text: clean });
  hooks.onStart?.();
  return { engine };
}

function captionsOnly(clean, job, hooks, prefs, lang) {
  hooks.onEngine?.("captions", lang);
  const words = clean.split(" ");
  const perWord = 330 / (prefs.rate || 1);
  let i = 0, pos = 0, timer = 0, ended = false;
  const finish = () => { if (ended) return; ended = true; clearTimeout(timer); if (current === job) current = null; hooks.onEnd?.(); };
  job.stop = () => { job.cancelled = true; finish(); };
  const tick = () => {
    if (job.cancelled || ended) return;
    if (i >= words.length) return finish();
    hooks.onBoundary?.(pos, i * perWord, clean);
    pos += words[i].length + 1; i++;
    timer = setTimeout(tick, perWord + words[i - 1].length * 18);
  };
  hooks.onStart?.(); tick();
  return { engine: "captions" };
}

/* ================= the avatar ================= */
export function mountTeacher(host, { kind = "ustad", mini = false, name = "Ustad", role = "your Arabic teacher" } = {}) {
  setTeacherKind(kind);
  host.innerHTML = `<div class="teacher ${kind}${mini ? " mini" : ""}">
      <div class="stagewrap"><div class="handcard"></div>${SVGS[kind] || SVGS.ustad}</div>
      <div class="nameplate"><span class="mic-dot"></span><b>${name}</b> · <span>${role}</span></div></div>`;
  const tile = host.querySelector(".teacher"), toon = host.querySelector("svg.toon"), card = host.querySelector(".handcard");
  const R = Object.fromEntries([...host.querySelectorAll("[data-r]")].map((n) => [n.dataset.r, n]));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let speaking = false, alive = true, raf = 0, t0 = performance.now();
  let cps = 13, wordVis = null, wordStart = 0, visDur = 140;
  let audio = null;
  const wave = new Float32Array(512);
  const cur = { o: .08, w: .55, r: 0, t: 0 };
  let blinkT = 2 + Math.random() * 3, armAng = 0, armTarget = 0, pointAng = 0, pointTarget = 0, penOn = false, writing = 0;
  let gaze = { x: 0, y: 0 }, gazeTgt = { x: 0, y: 0 }, nextLook = 0, browPulse = 0, mood = "neutral", nod = 0, gest = 0;
  let sayId = 0;

  function mouthTarget(now) {
    if (!speaking) return null;
    if (audio) {
      audio.analyser.getFloatTimeDomainData(wave);
      let sum = 0; for (let i = 0; i < wave.length; i++) sum += wave[i] * wave[i];
      const rms = Math.sqrt(sum / wave.length);
      const pos = Math.min(1, Math.max(0, (audio.ctx.currentTime - audio.start) / audio.duration));
      const L = audio.letters;
      const shape = VIS[letterVis(L[Math.min(L.length - 1, Math.floor(pos * L.length))] || "a")];
      return { o: Math.min(1, rms * 7.5), w: shape.w, r: shape.r, t: shape.t };
    }
    if (wordVis) { const k = Math.floor((now - wordStart) / visDur); return k < wordVis.length ? VIS[wordVis[k]] : VIS.rest; }
    const s = Math.sin(now / 70) * .5 + .5; return { o: .15 + s * .65, w: .7 - .2 * s, r: 0, t: .3 };
  }

  function loop(now) {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - t0) / 1000) || .016; t0 = now;
    const breathe = reduced ? 0 : Math.sin(now / 900) * (speaking ? 2.4 : 1.6);
    toon.style.transform = `translateY(${breathe.toFixed(2)}px)`;
    // eyelids: blink, and a softer, half-closed "smiling eyes" look when happy
    blinkT -= dt;
    const blinking = blinkT <= 0; if (blinkT < -.12) blinkT = 2.2 + Math.random() * 3.4;
    R.lids.style.opacity = blinking ? 1 : 0;
    R.eyes.setAttribute("transform", mood === "happy" && !speaking ? "translate(130 122) scale(1 .82) translate(-130 -122)" : "");
    if (now > nextLook) {
      const r = Math.random();
      if (pointTarget || writing) gazeTgt = r < .75 ? { x: .82, y: -.08 } : { x: Math.random() * .3 - .15, y: 0 };
      else if (r < .5) gazeTgt = { x: Math.random() * .4 - .2, y: Math.random() * .3 - .15 };
      else if (r < .7) gazeTgt = { x: .78, y: -.1 };
      else if (r < .84) gazeTgt = { x: -.55, y: .05 };
      else gazeTgt = { x: 0, y: -.02 };
      nextLook = now + 1100 + Math.random() * 2200;
    }
    gaze.x += (gazeTgt.x - gaze.x) * Math.min(1, dt * 12); gaze.y += (gazeTgt.y - gaze.y) * Math.min(1, dt * 12);
    R.gaze.setAttribute("transform", `translate(${(gaze.x * 3.4).toFixed(2)} ${(gaze.y * 2.6).toFixed(2)})`);
    nod = Math.max(0, nod - dt * 1.6);
    const nodY = Math.sin((1 - nod) * Math.PI * 2) * 5 * nod;
    const tilt = mood === "curious" ? 4 : 0;
    R.head.setAttribute("transform", `translate(${(gaze.x * 2).toFixed(2)} ${nodY.toFixed(2)}) rotate(${(gaze.x * 2.4 + tilt).toFixed(2)} 130 196)`);
    browPulse = Math.max(0, browPulse - dt * 1.8);
    R.brows.setAttribute("transform", `translate(0 ${(-((MOODBROW[mood] ?? .12) + browPulse * .5) * 5).toFixed(2)})`);
    // explaining gestures while talking with free hands
    gest += ((speaking && !armTarget && !pointTarget && !reduced ? 1 : 0) - gest) * Math.min(1, dt * 3);
    const gl = Math.sin(now / 520), gr = Math.sin(now / 610 + 1.3);
    // left arm: holds the key-idea card up
    armAng += (armTarget - armAng) * Math.min(1, dt * 7);
    const wob = Math.sin(now / 600) * 3 * armAng;
    const hx = lerp(112, 58, armAng) - gest * (6 + gl * 4), hy = lerp(282, 178, armAng) - Math.abs(wob) - gest * (14 + gl * 10);
    R.foreL.setAttribute("d", `M100 246 L${hx.toFixed(1)} ${hy.toFixed(1)}`); R.handL.setAttribute("cx", hx.toFixed(1)); R.handL.setAttribute("cy", hy.toFixed(1));
    // right arm: points at the board, or writes on it with the pen
    pointAng += (pointTarget - pointAng) * Math.min(1, dt * 6);
    const tap = writing ? Math.sin(now / 90) * 2.2 : Math.sin(now / 420) * 2.5 * pointAng;
    const px = lerp(148, 222, pointAng) + gest * (6 + gr * 5) + (writing ? Math.sin(now / 160) * 3 : 0);
    const py = lerp(282, 200, pointAng) + tap - gest * (16 + gr * 10);
    R.foreR.setAttribute("d", `M160 246 L${px.toFixed(1)} ${py.toFixed(1)}`); R.handR.setAttribute("cx", px.toFixed(1)); R.handR.setAttribute("cy", py.toFixed(1));
    R.finger.setAttribute("d", `M${(px + 6).toFixed(1)} ${(py - 5).toFixed(1)} L${(px + 20).toFixed(1)} ${(py - 15).toFixed(1)}`);
    R.finger.style.opacity = pointAng > .55 && !penOn ? 1 : 0;
    R.pen.style.opacity = penOn ? 1 : 0;
    R.pen.setAttribute("transform", `translate(${(px + 9).toFixed(1)} ${(py - 6).toFixed(1)}) rotate(${penOn ? 52 : 20})`);
    // mouth
    const tgt = mouthTarget(now);
    if (tgt) for (const k in cur) cur[k] += (tgt[k] - cur[k]) * Math.min(1, dt * 22);
    R.talk.style.opacity = speaking ? 1 : 0; R.smile.style.opacity = speaking ? 0 : 1;
    if (speaking) {
      const rx = 7 + cur.w * 9 - cur.r * 5, ry = 2.5 + cur.o * 10;
      R.talkShape.setAttribute("rx", rx.toFixed(1)); R.talkShape.setAttribute("ry", ry.toFixed(1));
      const tw = rx * 1.2; R.teeth.setAttribute("x", (130 - tw / 2).toFixed(1)); R.teeth.setAttribute("width", tw.toFixed(1));
      R.teeth.setAttribute("y", (170 - ry).toFixed(1)); R.teeth.style.opacity = cur.o > .2 && cur.t > .35 ? .95 : 0;
      R.tongue.setAttribute("cy", (170 + ry * .55).toFixed(1));
    }
  }
  raf = requestAnimationFrame(loop);

  function setSpeaking(on) {
    speaking = on; tile.classList.toggle("speaking", on);
    if (!on) { audio = null; R.smile.setAttribute("d", SMILE[mood] || SMILE.neutral); }
  }

  const tApi = {
    kind,
    get speaking() { return speaking; },
    // Speak a line; onEnd fires when finished (or straight away when muted). onEngine reports natural / browser / captions.
    say(text, { onEnd, lang, onEngine } = {}) {
      const id = ++sayId;
      setSpeaking(false); wordVis = null;
      return speak(text, {
        onEngine: (e, l) => { if (id === sayId) onEngine?.(e, l); },
        onAudio: (info) => { if (id === sayId) audio = { ...info, letters: lettersOf(info.text).length ? lettersOf(info.text) : ["a"] }; },
        onStart: () => { if (id !== sayId) return; setSpeaking(true); browPulse = 1; },
        onBoundary: (charIndex, elapsed, clean) => {
          if (id !== sayId) return;
          if (elapsed > 40) { const c = charIndex / (elapsed / 1000); if (c > 5 && c < 24) cps = cps * .6 + c * .4; }
          const m = clean.slice(charIndex).match(/^\S+/); const word = m ? m[0] : "";
          wordVis = wordVisemes(word); wordStart = performance.now();
          const wordDur = Math.max(180, ((lettersOf(word).length || 1) / cps) * 1000);
          visDur = Math.max(70, wordDur / wordVis.length);
        },
        onEnd: () => { if (id === sayId) setSpeaking(false); onEnd?.(); },
      }, { lang });
    },
    stop() { sayId++; stopSpeaking(); setSpeaking(false); },
    setMood(m) { mood = m; if (!speaking) R.smile.setAttribute("d", SMILE[m] || SMILE.neutral); },
    pulse() { browPulse = 1; },
    nod() { nod = 1; },
    glanceBoard() { gazeTgt = { x: .8, y: -.12 }; nextLook = performance.now() + 1500; },
    glanceHand() { gazeTgt = { x: -.85, y: -.32 }; nextLook = performance.now() + 1500; },
    present(on) { armTarget = on ? 1 : 0; },
    point(on) { pointTarget = on ? 1 : 0; if (on) tApi.glanceBoard(); },
    pen(on) { penOn = !!on; },
    write(on) { writing = on ? 1 : 0; penOn = !!on || penOn; pointTarget = on ? .85 : pointTarget; if (on) tApi.glanceBoard(); },
    showCard(label, html) { card.innerHTML = `<div class="hc-label">${label}</div><div>${html}</div>`; card.classList.add("show"); },
    hideCard() { card.classList.remove("show"); },
    destroy() { alive = false; cancelAnimationFrame(raf); tApi.stop(); },
  };
  return tApi;
}
