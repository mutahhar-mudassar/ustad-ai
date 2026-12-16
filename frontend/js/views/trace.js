// Letter tracing (takhti practice): trace each of the 28 letters over a faint guide with a finger, pen or mouse.
// Scored right here in the browser — how much of the letter you covered, how much ink stayed inside it, and
// whether you remembered the dots. 2 stars (70+) the first time = 3 XP; all 28 letters at 2 stars = the Khattat badge.
import { api, applyReward, session } from "../api.js";
import { esc, celebrate, toast } from "../ui.js";
import { t, L, X, explainLang, teacherName, lang } from "../i18n.js";
import { mountTeacher } from "../teacher.js";
import { LETTERS } from "../letters.js";

const N = 128; // scoring grid (N×N)
const FONT = `"Amiri", "Noto Naskh Arabic", "Scheherazade New", serif`;
const stars = (s) => (s >= 85 ? 3 : s >= 70 ? 2 : s >= 50 ? 1 : 0);
const starHTML = (s) => "★".repeat(stars(s)) + `<span class="off">${"★".repeat(3 - stars(s))}</span>`;

export async function render(root, { params }) {
  const data = await api("/trace");
  let traced = data.traced || {};
  let idx = Math.max(0, LETTERS.findIndex((l) => l.ch === decodeURIComponent(params[0] || "")));
  if (!params[0]) { const first = LETTERS.findIndex((l) => (traced[l.ch] || 0) < 70); idx = first < 0 ? 0 : first; }
  const kind = session.user?.teacher || "ustad";
  const P = (en, ur) => (explainLang() === "ur" ? ur : en);

  root.innerHTML = `<div class="wrap">
    <div class="page-head"><div><h1>✍️ ${t("tc.title")}</h1><p class="muted" style="margin:4px 0 0">${t("tc.sub")}</p></div><span class="pill" id="prog"></span></div>
    <div class="trace-grid">
      <div class="card trace-main">
        <div class="trace-top"><div><span class="ar trace-name" id="tname" lang="ar"></span> <span class="tr" id="ttr"></span></div><div class="stars" id="tstars"></div></div>
        <div class="trace-pad" id="pad"><canvas id="cv" aria-label="${t("tc.title")}"></canvas></div>
        <p class="small muted" id="ttip" dir="auto" style="margin:8px 0 0"></p>
        <div class="row" style="margin-top:10px">
          <button class="btn primary" id="tcheck">✓ ${t("tc.check")}</button>
          <button class="btn" id="tclear">⟲ ${t("tc.clear")}</button>
          <button class="listen" id="thear">🔊 ${t("tc.hear")}</button>
          <span style="margin-inline-start:auto"></span>
          <button class="btn ghost" id="tprev">${lang() === "en" ? "←" : "→"} ${t("tc.prev")}</button>
          <button class="btn" id="tnext">${t("tc.next")} ${lang() === "en" ? "→" : "←"}</button>
        </div>
        <div id="tres" aria-live="polite"></div>
      </div>
      <div class="trace-side">
        <div id="th"></div>
        <div class="card" style="padding:14px"><div class="letter-chips" id="chips"></div></div>
      </div>
    </div></div>`;

  const teacher = mountTeacher(root.querySelector("#th"), { kind, name: teacherName(kind), role: t("t.role") });
  const cv = root.querySelector("#cv"), pad = root.querySelector("#pad"), chips = root.querySelector("#chips"), res = root.querySelector("#tres");
  const g = cv.getContext("2d");
  let size = 320, dpr = 1, strokes = [], cur = null, glyph = null, destroyed = false;

  try { await Promise.race([document.fonts?.load(`100px ${FONT}`), new Promise((r) => setTimeout(r, 1500))]); } catch { /* system font */ }

  function drawChips() {
    chips.innerHTML = LETTERS.map((l, i) => `<button type="button" class="lchip ${i === idx ? "on" : ""} ${(traced[l.ch] || 0) >= 70 ? "done" : ""}" data-i="${i}" lang="ar" title="${esc(l.tr)}">${l.ch}<i>${stars(traced[l.ch] || 0) ? "★".repeat(stars(traced[l.ch] || 0)) : ""}</i></button>`).join("");
    chips.querySelectorAll(".lchip").forEach((b) => b.onclick = () => select(+b.dataset.i));
    const n = LETTERS.filter((l) => (traced[l.ch] || 0) >= 70).length;
    root.querySelector("#prog").textContent = `🖋️ ${t("tc.progress", { n })}`;
  }

  // Where the letter sits: same font, centred by its real ink box, so the guide and the scoring grid always match.
  function layout(ctx, S, ch) {
    let fs = S * 0.62;
    ctx.font = `${fs}px ${FONT}`;
    let m = ctx.measureText(ch);
    const w = (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || m.width), h = (m.actualBoundingBoxAscent || fs * .7) + (m.actualBoundingBoxDescent || fs * .3);
    const k = Math.min(1, (S * 0.72) / Math.max(w, h)); fs *= k;
    ctx.font = `${fs}px ${FONT}`; m = ctx.measureText(ch);
    const left = m.actualBoundingBoxLeft || 0, right = m.actualBoundingBoxRight || m.width, asc = m.actualBoundingBoxAscent || fs * .7, desc = m.actualBoundingBoxDescent || fs * .3;
    return { fs, x: S / 2 - (right - left) / 2, y: S / 2 + (asc - desc) / 2 };
  }

  function buildMask(ch) {
    const c = document.createElement("canvas"); c.width = c.height = N;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.textBaseline = "alphabetic"; x.textAlign = "left"; x.direction = "rtl";
    const L0 = layout(x, N, ch);
    x.fillStyle = "#000"; x.fillText(ch, L0.x, L0.y);
    const body = x.getImageData(0, 0, N, N).data;
    // A slightly fatter version, so ink right on the edge still counts as "inside".
    x.lineWidth = N * 0.05; x.strokeStyle = "#000"; x.lineJoin = "round"; x.strokeText(ch, L0.x, L0.y);
    const fat = x.getImageData(0, 0, N, N).data;
    const mask = new Uint8Array(N * N), wide = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) { mask[i] = body[i * 4 + 3] > 90 ? 1 : 0; wide[i] = fat[i * 4 + 3] > 40 ? 1 : 0; }
    // Connected parts: the body and each dot (or the small mark inside ك).
    const label = new Int32Array(N * N).fill(-1), parts = [];
    for (let i = 0; i < N * N; i++) {
      if (!mask[i] || label[i] >= 0) continue;
      const id = parts.length, stack = [i]; let area = 0; label[i] = id;
      while (stack.length) {
        const p = stack.pop(); area++;
        const px = p % N, py = (p / N) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
          const nx = px + dx, ny = py + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
          const q = ny * N + nx; if (mask[q] && label[q] < 0) { label[q] = id; stack.push(q); }
        }
      }
      parts.push(area);
    }
    const biggest = Math.max(...parts, 1);
    return { mask, wide, label, parts, small: parts.map((a) => a < biggest * 0.2) };
  }

  function resize() {
    size = Math.min(380, Math.max(240, pad.clientWidth - 4));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cv.height = Math.round(size * dpr); cv.style.width = cv.style.height = `${size}px`;
    draw();
  }

  function draw() {
    const S = size, ch = LETTERS[idx].ch;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, S, S);
    g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, S, S);
    g.strokeStyle = "#ece3cf"; g.lineWidth = 1; g.setLineDash([4, 6]);
    for (const f of [1 / 3, 2 / 3]) { g.beginPath(); g.moveTo(0, S * f); g.lineTo(S, S * f); g.stroke(); g.beginPath(); g.moveTo(S * f, 0); g.lineTo(S * f, S); g.stroke(); }
    g.setLineDash([]);
    g.textBaseline = "alphabetic"; g.textAlign = "left"; g.direction = "rtl";
    const L1 = layout(g, S, ch);
    g.fillStyle = "rgba(15,107,92,.13)"; g.fillText(ch, L1.x, L1.y);
    g.lineWidth = 1.5; g.strokeStyle = "rgba(15,107,92,.35)"; g.setLineDash([3, 4]); g.strokeText(ch, L1.x, L1.y); g.setLineDash([]);
    g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#0f6b5c"; g.lineWidth = S * 0.045;
    for (const st of [...strokes, ...(cur ? [cur] : [])]) {
      g.beginPath();
      st.forEach(([x, y], i) => (i ? g.lineTo(x * S, y * S) : g.moveTo(x * S, y * S)));
      if (st.length === 1) g.lineTo(st[0][0] * S + 0.1, st[0][1] * S);
      g.stroke();
    }
  }

  function select(i) {
    idx = (i + LETTERS.length) % LETTERS.length; strokes = []; cur = null; res.innerHTML = "";
    const l = LETTERS[idx];
    glyph = buildMask(l.ch);
    root.querySelector("#tname").textContent = `${l.ch}  ·  ${l.name}`;
    root.querySelector("#ttr").textContent = l.tr;
    root.querySelector("#ttip").textContent = X(l.tip);
    root.querySelector("#tstars").innerHTML = (traced[l.ch] ? `<span class="small muted">${t("tc.best", { n: traced[l.ch] })}</span> ` : "") + starHTML(traced[l.ch] || 0);
    history.replaceState(null, "", `#/trace/${encodeURIComponent(l.ch)}`);
    drawChips(); draw();
    teacher.say(l.name, { lang: "ar" });
  }

  // Pointer input (finger, pen or mouse).
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  cv.onpointerdown = (e) => { e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = [pos(e)]; draw(); };
  cv.onpointermove = (e) => { if (!cur) return; const p = pos(e), q = cur[cur.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.004) { cur.push(p); draw(); } };
  // End the stroke however the pointer is released (inside an embedded frame the canvas may not get pointerup).
  const endStroke = () => { if (cur) { strokes.push(cur); cur = null; draw(); } };
  cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = endStroke;
  window.addEventListener("pointerup", endStroke);

  function score() {
    const c = document.createElement("canvas"); c.width = c.height = N;
    const x = c.getContext("2d", { willReadFrequently: true }); x.lineCap = x.lineJoin = "round"; x.strokeStyle = "#000";
    const ink = (w) => {
      x.clearRect(0, 0, N, N); x.lineWidth = w;
      for (const st of strokes) { x.beginPath(); st.forEach(([a, b], i) => (i ? x.lineTo(a * N, b * N) : x.moveTo(a * N, b * N))); if (st.length === 1) x.lineTo(st[0][0] * N + 0.1, st[0][1] * N); x.stroke(); }
      const d = x.getImageData(0, 0, N, N).data, out = new Uint8Array(N * N);
      for (let i = 0; i < N * N; i++) out[i] = d[i * 4 + 3] > 60 ? 1 : 0;
      return out;
    };
    const broad = ink(N * 0.11), thin = ink(N * 0.03);
    const { mask, wide, label, parts, small } = glyph;
    const hit = parts.map(() => 0);
    let inkAll = 0, inkIn = 0;
    for (let i = 0; i < N * N; i++) {
      if (mask[i] && broad[i]) hit[label[i]]++;
      if (thin[i]) { inkAll++; if (wide[i]) inkIn++; }
    }
    if (!inkAll) return null;
    const bodyArea = parts.reduce((s, a, k) => s + (small[k] ? 0 : a), 0) || 1;
    const bodyHit = hit.reduce((s, h, k) => s + (small[k] ? 0 : h), 0);
    const coverage = bodyHit / bodyArea, precision = inkIn / inkAll;
    const dotsMissed = parts.some((a, k) => small[k] && hit[k] / a < 0.3);
    const s = Math.round(100 * Math.min(1, Math.pow(Math.min(1, coverage / 0.92), 0.9) * Math.pow(precision, 1.1) * (dotsMissed ? 0.82 : 1)));
    return { score: s, coverage, precision, dotsMissed };
  }

  root.querySelector("#tclear").onclick = () => { strokes = []; res.innerHTML = ""; draw(); };
  root.querySelector("#thear").onclick = () => teacher.say(LETTERS[idx].name, { lang: "ar" });
  root.querySelector("#tnext").onclick = () => select(idx + 1);
  root.querySelector("#tprev").onclick = () => select(idx - 1);
  root.querySelector("#tcheck").onclick = async () => {
    endStroke();
    const r = score();
    if (!r) { toast(t("tc.empty")); return; }
    const l = LETTERS[idx], st = stars(r.score);
    const notes = [];
    if (r.dotsMissed) notes.push(t("tc.dots"));
    if (r.precision < 0.75) notes.push(t("tc.outside"));
    if (r.coverage < 0.7) notes.push(t("tc.cover"));
    const head = st === 3 ? t("tc.great") : st === 2 ? t("tc.good") : st === 1 ? t("tc.ok") : t("tc.try");
    res.innerHTML = `<div class="trace-res s${st}"><div class="big-stars">${starHTML(r.score)}</div><div><b>${esc(head)}</b> <span class="muted">${r.score}%</span>${notes.length ? `<div class="small">${notes.map(esc).join(" · ")}</div>` : ""}</div>
      ${st >= 2 ? `<button class="btn primary" id="tgo">${t("tc.next")} ${lang() === "en" ? "→" : "←"}</button>` : ""}</div>`;
    res.querySelector("#tgo")?.addEventListener("click", () => select(idx + 1));
    teacher.setMood(st >= 2 ? "happy" : "concern"); if (st >= 2) teacher.nod();
    teacher.say(st >= 2 ? P("MashaAllah, beautiful!", "ماشاءاللہ، بہت خوب!") : r.dotsMissed ? P("Good — now add the dots.", "اچھا — اب نقطے بھی لگائیں۔") : P("Nice try. Go over the grey letter once more.", "اچھی کوشش۔ سرمئی حرف کے اوپر ایک بار اور لکھیں۔"), { lang: explainLang() });
    try {
      const prevLevel = session.user?.level;
      const out = await api("/trace", { method: "POST", body: { letter: l.ch, score: r.score } });
      if (destroyed) return;
      traced = out.traced; applyReward(out); celebrate(out, prevLevel);
      root.querySelector("#tstars").innerHTML = `<span class="small muted">${t("tc.best", { n: traced[l.ch] })}</span> ${starHTML(traced[l.ch] || 0)}`;
      drawChips();
    } catch (e) { toast(e.message, "bad"); }
  };

  const ro = new ResizeObserver(() => resize());
  ro.observe(pad);
  select(idx); resize();
  return () => { destroyed = true; ro.disconnect(); window.removeEventListener("pointerup", endStroke); teacher.destroy(); };
}
