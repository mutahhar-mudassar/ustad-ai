// A tiny fake Gemini API for tests: text, JSON (writing check), listening to audio (pronunciation check)
// and text-to-speech audio (single lines, and batches with pauses for scripts/build-audio.mjs, plus quota errors).
// It records every request so tests can check what the app sent.
import http from "node:http";

function tone(rate, seconds, freq = 200) {
  const n = Math.round(rate * seconds), pcm = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) {
    const env = 0.55 + 0.45 * Math.sin((i / rate) * Math.PI * 6);
    pcm.writeInt16LE(Math.round(Math.sin((2 * Math.PI * freq * i) / rate) * 12000 * env), i * 2);
  }
  return pcm;
}

export function startMockGemini(port = 0) {
  const calls = [];
  const seen = { quotaMin: 0 };
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const json = body ? JSON.parse(body) : {};
      const model = decodeURIComponent(req.url).match(/models\/([^:]+):/)?.[1] || "";
      const prompt = json.contents?.map((c) => c.parts.map((p) => p.text).join(" ")).join(" ") || "";
      calls.push({ model, json, prompt, key: req.headers["x-goog-api-key"] });
      const send = (status, obj) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };
      if (prompt.includes("FAIL")) return send(500, { error: { message: "boom" } });

      if (model.includes("tts")) {
        const rate = 24000;
        if (prompt.includes("QUOTA_DAY")) return send(429, { error: { code: 429, status: "RESOURCE_EXHAUSTED", details: [{ "@type": "type.googleapis.com/google.rpc.QuotaFailure", violations: [{ quotaId: "GenerateRequestsPerDayPerProjectPerModel-FreeTier" }] }] } });
        if (prompt.includes("QUOTA_MIN") && seen.quotaMin++ === 0) return send(429, { error: { code: 429, status: "RESOURCE_EXHAUSTED", details: [{ "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "1s" }] } });
        let pcm;
        if (prompt.includes("Pause for two full seconds")) {
          // A batch: one burst of "speech" per line, as long as the line, with a 1 s pause between them.
          const lines = prompt.slice(prompt.indexOf(":") + 1).split("\n").map((l) => l.trim()).filter(Boolean);
          const parts = [];
          lines.forEach((l, i) => { if (i) parts.push(Buffer.alloc(rate * 2)); parts.push(tone(rate, Math.max(0.35, 0.07 * l.replace(/\s/g, "").length))); });
          pcm = Buffer.concat(parts);
        } else pcm = tone(rate, 0.8); // 0.8 s with a pulsing envelope — like real speech, it gets loud and quiet
        return send(200, { candidates: [{ content: { parts: [{ inlineData: { mimeType: `audio/L16;codec=pcm;rate=${rate}`, data: pcm.toString("base64") } }] } }] });
      }
      // Pronunciation check: the request carries a WAV recording.
      const audioPart = json.contents?.flatMap((c) => c.parts).find((p) => p.inlineData?.mimeType === "audio/wav");
      if (audioPart) {
        const great = prompt.includes("Target: بِسْمِ");
        const out = great ? { score: 93, verdict: "great", heard: "بِسْمِ", tips: ["Lovely — the س is clear."] }
          : { score: 58, verdict: "retry", heard: "سَلَاسَة", tips: ["ث is said with the tongue between the teeth, not like س.", "Hold the long ā.", "extra tip that should be dropped"] };
        return send(200, { candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] });
      }
      if (json.generationConfig?.responseMimeType === "application/json") {
        const review = {
          summary: "Almost right — one letter is the Urdu form.",
          corrected: "هٰذَا كِتَابٌ",
          comments: [
            { kind: "good", text: "Word order is correct." },
            { kind: "issue", text: "Use Arabic ك instead of Urdu ک." },
            { kind: 5, text: "" },
          ],
        };
        return send(200, { candidates: [{ content: { parts: [{ text: "```json\n" + JSON.stringify(review) + "\n```" }] } }] });
      }
      return send(200, { candidates: [{ content: { parts: [{ text: "Mock Ustad: what sound does this letter make?" }] } }] });
    });
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve({ server, calls, url: `http://127.0.0.1:${server.address().port}` })));
}

// Run standalone to try the AI features locally without a key:
//   node test/mock-gemini.mjs        then start the API with GEMINI_API_KEY=mock GEMINI_BASE_URL=http://127.0.0.1:4999
if (import.meta.url === `file://${process.argv[1]}`) {
  const { url } = await startMockGemini(Number(process.env.PORT) || 4999);
  console.log(`Mock Gemini listening on ${url}`);
}
