// Practice drills for a topic: multiple choice (with listen buttons) and build-the-word tiles, then
// "write it yourself" with an on-screen Arabic keyboard and the writing checker (catches Urdu letters).
import { api, applyReward, session } from "../api.js";
import { esc, celebrate, toast, shuffled, bare } from "../ui.js";
import { t, L, X, explainLang, teacherName } from "../i18n.js";
import { mountTeacher } from "../teacher.js";

const isAr = (s) => typeof s === "string" && /[؀-ۿ]/.test(s) && !/[a-z]{3}/i.test(s);
const LETTERS = "ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي ء ة ى أ إ آ ؤ ئ".split(" ");
const MARKS = [["َ", "fatha"], ["ِ", "kasra"], ["ُ", "damma"], ["ْ", "sukoon"], ["ّ", "shadda"], ["ً", "an"], ["ٍ", "in"], ["ٌ", "un"]];

export async function render(root, { params }) {
  const slug = params[0];
  const topic = await api(`/lessons/${encodeURIComponent(slug)}`);
  const kind = session.user?.teacher || "ustad";
  const items = topic.drills;
  root.innerHTML = `<div class="wrap">
    <div class="page-head"><div><h1>${t("dr.title", { topic: esc(L(topic.title)) })}</h1><p class="muted" style="margin:4px 0 0">${t("dr.sub", { n: items.length })}</p></div><a class="btn" href="#/lesson/${slug}">📖 ${t("learn.again")}</a></div>
    <div class="class-grid"><div id="th"></div><div class="board" id="db"></div></div>
    <div class="card" style="margin-top:18px"><h2>${t("dr.write")}</h2><p class="muted small" style="margin-top:0">${t("dr.writeSub")}</p>
      <textarea class="writebox" id="wb" lang="ar" dir="rtl" rows="2" maxlength="400" placeholder="هٰذَا كِتَابٌ"></textarea>
      <div class="akb" id="akb"></div>
      <div class="row" style="margin-top:10px"><button class="primary" id="chk">${t("dr.checkWriting")}</button></div>
      <div id="wres"></div></div>
  </div>`;
  const teacher = mountTeacher(root.querySelector("#th"), { kind, name: teacherName(kind), role: t("t.role") });
  const board = root.querySelector("#db");
  const ex = explainLang();
  const say = (text) => teacher.say(text, { lang: ex });
  let qi = 0, firstRight = 0, tries = 0, hintN = 0;

  function show() {
    if (qi >= items.length) return finish();
    const d = items[qi]; tries = 0;
    teacher.setMood("curious"); teacher.point(true);
    const head = `<div class="eyebrow">${t("dr.of", { i: qi + 1, n: items.length })}</div><div class="drill-q">${esc(X(d.prompt))}${d.ar ? `<span class="ar" lang="ar">${esc(d.ar)}</span>` : ""}</div>`;
    const foot = `<div class="row" style="margin-top:auto;padding-top:12px"><button class="ghost" id="hint">${t("dr.hint")}</button><span id="msg" class="small" aria-live="polite"></span></div>`;
    say(X(d.prompt) + (d.ar ? " " + d.ar : ""));
    if (d.type === "choose") {
      const order = shuffled(d.choices.map((_, i) => i));
      board.innerHTML = head + `<div class="choices">${order.map((i) => `<button class="choice" data-i="${i}">${isAr(d.choices[i]) ? `<span class="ar" lang="ar">${esc(d.choices[i])}</span>` : esc(X(d.choices[i]))}</button>`).join("")}</div>${d.ar ? `<div class="row" style="margin-top:10px"><button class="listen" id="ls">🔊 ${t("cls.listen")}</button></div>` : ""}` + foot;
      board.querySelector("#ls")?.addEventListener("click", () => teacher.say(d.ar, { lang: "ar" }));
      board.querySelectorAll(".choice").forEach((b) => b.onclick = () => answer(+b.dataset.i === d.answer, b));
    } else {
      const pool = shuffled(d.tiles.map((x, i) => ({ x, i })));
      let picked = [];
      board.innerHTML = head + `<p class="small muted" style="margin:6px 0 0">${t("dr.build")}</p>
        <div class="slots ${d.words ? "words" : ""}" id="slots" aria-live="polite"></div><div class="joined" id="joined" lang="ar"></div>
        <div class="tiles">${pool.map((p) => `<button class="tile" data-i="${p.i}" lang="ar">${esc(p.x)}</button>`).join("")}</div>
        <div class="row" style="margin-top:12px"><button class="primary" id="ok">${t("dr.check")}</button><button class="ghost" id="clr">${t("dr.clear")}</button></div>` + foot;
      const slots = board.querySelector("#slots"), joined = board.querySelector("#joined");
      const draw = () => {
        slots.innerHTML = picked.map((i) => `<span class="pill ar" style="font-size:24px">${esc(d.tiles[i])}</span>`).join("");
        joined.textContent = picked.map((i) => d.tiles[i]).join(d.words ? " " : "");
        board.querySelectorAll(".tile").forEach((b) => b.classList.toggle("used", picked.includes(+b.dataset.i)));
      };
      board.querySelectorAll(".tile").forEach((b) => b.onclick = () => { picked.push(+b.dataset.i); draw(); });
      board.querySelector("#clr").onclick = () => { picked = []; draw(); slots.classList.remove("ok", "no"); };
      board.querySelector("#ok").onclick = () => {
        const got = picked.map((i) => d.tiles[i]);
        const right = got.length === d.answer.length && got.every((g, k) => bare(g) === bare(d.answer[k]));
        slots.classList.remove("ok", "no"); void slots.offsetWidth; slots.classList.add(right ? "ok" : "no");
        if (right) { joined.textContent = d.show; teacher.say(d.show, { lang: "ar" }); }
        answer(right, null, !right ? () => { picked = []; later(draw, 600); } : null);
      };
    }
    board.querySelector("#hint").onclick = async () => {
      try { const r = await api("/tutor/hint", { method: "POST", body: { slug, drill: qi, attempt: hintN++, lang: ex, teacher: kind } }); board.querySelector("#msg").textContent = r.text; say(r.text); }
      catch (e) { toast(e.message, "bad"); }
    };
  }
  const timers = new Set(); const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };

  function answer(right, btn, onWrong) {
    tries++;
    const msg = board.querySelector("#msg");
    if (right) {
      if (tries === 1) firstRight++;
      btn?.classList.add("correct"); board.querySelectorAll(".choice").forEach((x) => (x.disabled = true));
      teacher.setMood("happy"); teacher.nod();
      msg.textContent = t("dr.right"); msg.style.color = "var(--green)";
      if (!btn) { /* build: the word is spoken already */ } else say(ex === "ur" ? "شاباش!" : "Well done!");
      qi++; later(show, 1300);
    } else {
      btn?.classList.add("wrong"); if (btn) btn.disabled = true;
      teacher.setMood("concern");
      msg.textContent = t("dr.wrong"); msg.style.color = "var(--coral)";
      onWrong?.();
    }
  }

  async function finish() {
    teacher.point(false); teacher.setMood("happy");
    const prevLevel = session.user?.level;
    try {
      const r = await api(`/exercises/${slug}/submit`, { method: "POST", body: { passed: true, testsPassed: items.length } });
      applyReward(r);
      say(ex === "ur" ? `ماشاءاللہ! مشق مکمل۔ ${r.xpGained ? `${r.xpGained} XP ملے۔` : ""}` : `MashaAllah! Practice complete. ${r.xpGained ? `${r.xpGained} XP.` : ""}`);
      board.innerHTML = `<div class="result-hero"><div class="big">✅</div><h2>${t("dr.done")}</h2><p class="muted">${t("dr.doneSub", { right: firstRight, n: items.length })}</p>
        <div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="again">${t("dr.again")}</button>${topic.next ? `<a class="btn primary" href="#/lesson/${topic.next}">${t("cls.nextTopic")}</a>` : ""}<a class="btn ghost" href="#/review">🧠 ${t("nav.practice")}</a></div></div>`;
      board.querySelector("#again").onclick = () => { qi = 0; firstRight = 0; show(); };
      celebrate(r, prevLevel);
    } catch (e) { toast(e.message, "bad"); }
  }

  /* ----- write it yourself ----- */
  const wb = root.querySelector("#wb"), akb = root.querySelector("#akb"), wres = root.querySelector("#wres");
  akb.innerHTML = LETTERS.map((c) => `<button type="button" data-k="${c}">${c}</button>`).join("") + MARKS.map(([m, n]) => `<button type="button" class="mark" data-k="${m}" title="${n}">ـ${m}</button>`).join("")
    + `<button type="button" class="wide" data-k=" ">${t("dr.space")}</button><button type="button" class="wide" data-k="del">${t("dr.del")}</button>`;
  akb.querySelectorAll("button").forEach((b) => b.onclick = () => {
    const k = b.dataset.k, s = wb.selectionStart ?? wb.value.length, e = wb.selectionEnd ?? s;
    if (k === "del") { const cut = s === e ? Math.max(0, s - 1) : s; wb.value = wb.value.slice(0, cut) + wb.value.slice(e); wb.setSelectionRange(cut, cut); }
    else { wb.value = wb.value.slice(0, s) + k + wb.value.slice(e); wb.setSelectionRange(s + k.length, s + k.length); }
    wb.focus();
  });
  root.querySelector("#chk").onclick = async () => {
    const text = wb.value.trim(); if (!text) return wb.focus();
    wres.innerHTML = `<div class="spinner" style="margin:14px auto"></div>`;
    try {
      const r = await api("/tutor/check", { method: "POST", body: { slug, text, lang: ex, teacher: kind } });
      wres.innerHTML = `<p style="margin:12px 0 6px" dir="auto"><b>${esc(r.summary)}</b> ${r.source === "gemini" ? '<span class="tag ai">✨ AI</span>' : ""}</p>
        ${r.corrected ? `<div class="example" style="margin-bottom:8px"><div class="small muted">${t("dr.corrected")}</div><div class="bigar" lang="ar" style="font-size:34px">${esc(r.corrected)}</div></div>` : ""}
        <ul class="review">${r.comments.map((c) => `<li class="${c.kind}" dir="auto">${c.kind === "good" ? "✅" : c.kind === "issue" ? "⚠️" : "💡"} <span>${esc(c.text)}</span></li>`).join("")}</ul>`;
      say(r.summary);
    } catch (e) { wres.innerHTML = ""; toast(e.message, "bad"); }
  };

  show();
  return () => { timers.forEach(clearTimeout); teacher.destroy(); };
}
