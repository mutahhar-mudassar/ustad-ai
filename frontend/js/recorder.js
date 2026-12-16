// Records the microphone as a short 16 kHz mono WAV — the format the pronunciation check sends to Gemini.
// Uses the Web Audio API (works in Chrome, Safari and Firefox, unlike MediaRecorder's differing formats).
export const micSupported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext));

export async function startRecording({ maxMs = 6000, onLevel, onAutoStop } = {}) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") await ctx.resume().catch(() => {});
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  const chunks = [];
  let stopped = false;
  proc.onaudioprocess = (e) => {
    if (stopped) return;
    const d = e.inputBuffer.getChannelData(0);
    chunks.push(new Float32Array(d));
    let sum = 0; for (let i = 0; i < d.length; i += 8) sum += d[i] * d[i];
    onLevel?.(Math.min(1, Math.sqrt(sum / (d.length / 8)) * 6));
  };
  src.connect(proc); proc.connect(ctx.destination); // the processor only runs when connected; it outputs silence
  const timer = setTimeout(() => onAutoStop?.(), maxMs);
  const release = () => { clearTimeout(timer); try { proc.disconnect(); src.disconnect(); } catch { /* already */ } stream.getTracks().forEach((t) => t.stop()); ctx.close().catch(() => {}); };
  return {
    cancel() { if (!stopped) { stopped = true; release(); } },
    async stop() {
      if (stopped) return null;
      stopped = true;
      const rate = ctx.sampleRate;
      release();
      const all = merge(chunks);
      const trimmed = trimSilence(all, rate);
      if (!trimmed) return { silent: true };
      const pcm = downsample(trimmed, rate, 16000);
      const wav = encodeWav(pcm, 16000);
      return { silent: false, wav, blob: new Blob([wav], { type: "audio/wav" }), base64: toBase64(wav), seconds: pcm.length / 16000 };
    },
  };
}

function merge(chunks) {
  const out = new Float32Array(chunks.reduce((n, c) => n + c.length, 0));
  let o = 0; for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}

// Cut leading/trailing silence (20 ms frames); null when nothing was said.
function trimSilence(x, rate) {
  const f = Math.round(rate * 0.02), n = Math.floor(x.length / f);
  if (!n) return null;
  const rms = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let k = i * f; k < (i + 1) * f; k++) s += x[k] * x[k]; rms[i] = Math.sqrt(s / f); }
  const peak = Math.max(...rms);
  if (peak < 0.012) return null;
  const th = Math.max(0.008, peak * 0.12);
  let a = 0, b = n - 1;
  while (a < n && rms[a] < th) a++;
  while (b > a && rms[b] < th) b--;
  if ((b - a + 1) * 0.02 < 0.15) return null; // shorter than 150 ms: a click, not a word
  const pad = Math.round(0.15 / 0.02);
  return x.subarray(Math.max(0, a - pad) * f, Math.min(n, b + 1 + pad) * f);
}

function downsample(x, from, to) {
  if (from === to) return x;
  const ratio = from / to, out = new Float32Array(Math.floor(x.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const s = Math.floor(i * ratio), e = Math.min(x.length, Math.floor((i + 1) * ratio));
    let sum = 0; for (let k = s; k < e; k++) sum += x[k];
    out[i] = sum / Math.max(1, e - s); // average = a simple low-pass before decimating
  }
  return out;
}

export function encodeWav(pcm, rate) {
  const buf = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(buf);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); w(8, "WAVE"); w(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 0x7fff, true);
  return new Uint8Array(buf);
}

function toBase64(bytes) {
  let s = ""; const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) s += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
  return btoa(s);
}
