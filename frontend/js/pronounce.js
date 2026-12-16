// "Say it": the student records a word, and the teacher (Gemini, on the server) listens and gives feedback on the
// sounds Urdu speakers find hard. Without the AI — or in the demo — it becomes a self-check: play your voice and the
// teacher's side by side. Use pronounceButton(ar, translit) in any HTML, then bindPronounce(root).
import { api, applyReward, session } from "./api.js";
import { esc, modal, celebrate, toast } from "./ui.js";
import { t, explainLang } from "./i18n.js";
import { speak, stopSpeaking, voiceFeatures } from "./teacher.js";
import { micSupported, startRecording } from "./recorder.js";

export const pronounceButton = (ar, translit = "") => `<button type="button" class="listen mic" data-say="${esc(ar)}" data-tr="${esc(translit)}">🎙 ${t("pn.say")}</button>`;

export function bindPronounce(root) {
  root.querySelectorAll("[data-say]").forEach((b) => b.onclick = () => openPronounce(b.dataset.say, b.dataset.tr || ""));
}

let aiOff = false; // after the server says "no AI", stay in self-check mode for this visit

export async function openPronounce(target, translit) {
  stopSpeaking();
  let rec = null, lastBlob = null, raf = 0, level = 0, player = null;
  const close = modal(`<div class="pron">
      <div class="eyebrow">🎙 ${t("pn.title")}</div>
      <div class="bigar" lang="ar">${esc(target)}</div>${translit ? `<div class="translit">${esc(translit)}</div>` : ""}
      <div class="row" style="justify-content:center;margin:6px 0 2px"><button type="button" class="listen" id="pn-model">🔊 ${t("pn.teacher")}</button></div>
      <button type="button" class="micbtn" id="pn-rec" aria-label="${t("pn.say")}"><span class="ring" id="pn-ring"></span><span class="ico">🎙</span></button>
      <div class="small muted" id="pn-hint">${t("pn.tap")}</div>
      <div id="pn-out" aria-live="polite"></div>
      <div class="row" style="justify-content:center;margin-top:10px"><button type="button" class="ghost" data-close>${t("close")}</button></div>
    </div>`, { button: false, onClose: () => { rec?.cancel(); cancelAnimationFrame(raf); player?.pause(); stopSpeaking(); } });
  const box = document.querySelector(".modal .pron");
  const recBtn = box.querySelector("#pn-rec"), ring = box.querySelector("#pn-ring"), hint = box.querySelector("#pn-hint"), out = box.querySelector("#pn-out");
  const playTeacher = () => { player?.pause(); speak(target, {}, { lang: "ar" }); };
  const playMine = () => { if (!lastBlob) return; stopSpeaking(); player?.pause(); player = new Audio(URL.createObjectURL(lastBlob)); player.play().catch(() => {}); };
  box.querySelector("#pn-model").onclick = playTeacher;

  if (!micSupported()) { recBtn.disabled = true; hint.textContent = t("pn.noMic"); return close; }

  const animate = () => { level = level * 0.7; ring.style.transform = `scale(${1 + level * 0.9})`; raf = requestAnimationFrame(animate); };
  const listening = (on) => { recBtn.classList.toggle("on", on); hint.textContent = on ? t("pn.listening") : t("pn.tap"); if (on) animate(); else { cancelAnimationFrame(raf); ring.style.transform = ""; } };

  recBtn.onclick = async () => {
    if (rec) return finish();
    out.innerHTML = ""; player?.pause(); stopSpeaking();
    try {
      rec = await startRecording({ maxMs: 6000, onLevel: (l) => { level = Math.max(level, l); }, onAutoStop: () => finish() });
      listening(true);
    } catch (e) {
      rec = null;
      hint.textContent = e && (e.name === "NotAllowedError" || e.name === "SecurityError") ? t("pn.denied") + " " + t("pn.noMic") : t("pn.noMic");
    }
  };

  async function finish() {
    const r = rec; rec = null; listening(false);
    const take = await r?.stop();
    if (!take) return;
    if (take.silent) { hint.textContent = t("pn.silent"); return; }
    lastBlob = take.blob;
    const f = await voiceFeatures();
    if (aiOff || !f.features?.pronounce || !session.token) return selfCheck();
    out.innerHTML = `<div class="spinner" style="margin:12px auto"></div><div class="small muted">${t("pn.checking")}</div>`;
    recBtn.disabled = true;
    try {
      const prevLevel = session.user?.level;
      const res = await api("/tutor/pronounce", { method: "POST", body: { target, translit, audio: take.base64, lang: explainLang() } });
      showResult(res);
      if (res.xpGained) { applyReward(res); celebrate(res, prevLevel); }
    } catch (e) {
      if (e.status === 503) { aiOff = true; return selfCheck(); }
      out.innerHTML = ""; toast(e.message, "bad");
    } finally { recBtn.disabled = false; }
  }

  function playRow() {
    return `<div class="row" style="justify-content:center;margin-top:10px"><button type="button" class="listen" data-p="mine">▶ ${t("pn.mine")}</button><button type="button" class="listen" data-p="teacher">🔊 ${t("pn.teacher")}</button></div>`;
  }
  function bindPlay() {
    out.querySelector('[data-p="mine"]').onclick = playMine;
    out.querySelector('[data-p="teacher"]').onclick = playTeacher;
  }

  function showResult(r) {
    const cls = r.verdict === "great" ? "ok" : r.verdict === "close" ? "mid" : "no";
    out.innerHTML = `<div class="pron-res ${cls}">
        <div class="score"><b>${r.score}</b><span>${t("pn.score")}</span></div>
        <div><div class="verdict-t">${r.verdict === "great" ? "🌟 " + t("pn.great") : r.verdict === "close" ? "👍 " + t("pn.close") : "🔁 " + t("pn.retry")}</div>
          ${r.heard ? `<div class="small muted">${t("pn.heard")}: <span class="ar" lang="ar" style="font-size:20px">${esc(r.heard)}</span></div>` : ""}</div></div>
      ${r.tips?.length ? `<ul class="review" style="margin-top:8px">${r.tips.map((x) => `<li class="tip" dir="${explainLang() === "ur" ? "rtl" : "ltr"}">💡 <span>${esc(x)}</span></li>`).join("")}</ul>` : ""}
      ${playRow()}`;
    bindPlay();
    if (r.verdict !== "great") hint.textContent = t("pn.again") + " — " + t("pn.tap");
  }

  function selfCheck() {
    out.innerHTML = `<p class="small" style="margin:10px 0 0"><b>${t("pn.self")}</b></p>${playRow()}
      <div class="row" style="justify-content:center;margin-top:8px"><button type="button" class="btn" data-s="yes">✅ ${t("pn.selfYes")}</button><button type="button" class="btn ghost" data-s="no">🔁 ${t("pn.selfNo")}</button></div>`;
    bindPlay();
    out.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => { hint.textContent = b.dataset.s === "yes" ? t("pn.selfYesMsg") : t("pn.selfNoMsg"); out.querySelectorAll("[data-s]").forEach((x) => (x.disabled = true)); });
    playMine();
  }
  return close;
}
