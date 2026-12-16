// The classroom: the Ustad / Ustadha teaches a topic concept by concept (explain → example → check → adapt),
// then writes on the board (takhti) with a deliberate mistake to spot, reads it back, and records the lesson.
import { api, applyReward, session } from "../api.js";
import { esc, celebrate, toast, shuffled } from "../ui.js";
import { t, L, X, explainLang, setExplainLang, teacherName, lang } from "../i18n.js";
import { mountTeacher, penSound, voicePrefs } from "../teacher.js";
import { createChat } from "../chat.js";
import { pronounceButton, bindPronounce } from "../pronounce.js";

const isAr = (s) => typeof s === "string" && /[؀-ۿ]/.test(s) && !/[a-z]{3}/i.test(s);
const choiceHTML = (c) => (isAr(c) ? `<span class="ar" lang="ar">${esc(c)}</span>` : esc(L(c)));
// Arabic typed one letter-with-its-harakat at a time.
const clusters = (s) => (typeof Intl !== "undefined" && Intl.Segmenter ? [...new Intl.Segmenter("ar", { granularity: "grapheme" }).segment(s)].map((x) => x.segment) : s.match(/\P{M}\p{M}*/gu) || []);

export async function render(root, { params }) {
  const slug = params[0];
  const topic = await api(`/lessons/${encodeURIComponent(slug)}`);
  const concepts = topic.concepts;
  const kind = session.user?.teacher || "ustad";
  const tName = teacherName(kind);

  root.innerHTML = `<div class="wrap">
    <div class="lesson-top">
      <a href="#/learn" class="btn ghost" style="padding:8px 0">${lang() === "en" ? "←" : "→"} ${t("cls.course")}</a>
      <div><div class="small muted">${t("learn.topic", { n: topic.order })}</div><b style="font-size:18px">${esc(L(topic.title))}</b></div>
      <div class="stepper" id="stepper"></div>
    </div>
    <div class="class-grid"><div id="teacher-host"></div><div class="board" id="board" aria-live="polite"></div></div>
    <div class="card console">
      <div class="adapt" id="adapt">⟳ ${t("cls.another")}</div>
      <div class="who"><span>${t("cls.says", { name: esc(tName) })}</span> <span id="pace"></span><span id="aitag"></span><span id="captag"></span>
        <div class="seg" id="exl" role="group" aria-label="${t("cls.explainIn")}"><button data-e="ur">اردو</button><button data-e="en">English</button></div></div>
      <p class="say" id="say"></p>
      <div id="controls"></div>
    </div>
  </div>`;

  const teacher = mountTeacher(root.querySelector("#teacher-host"), { kind, name: tName, role: t("t.role") });
  const boardEl = root.querySelector("#board"), sayEl = root.querySelector("#say"), controls = root.querySelector("#controls");
  const adapt = root.querySelector("#adapt"), paceEl = root.querySelector("#pace"), aiTag = root.querySelector("#aitag"), capTag = root.querySelector("#captag");
  let hcTimer = null, wbTok = 0, destroyed = false, lastStep = null;
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!destroyed) fn(); }, ms); timers.add(id); return id; };

  /* ---------------- voice: always in the explanation language; Arabic words in an Arabic voice ---------------- */
  function speak(text, opts = {}) {
    const l = opts.lang || explainLang();
    sayEl.classList.toggle("ur", l === "ur"); sayEl.dir = l === "en" ? "ltr" : "rtl";
    if (!opts.silentText) sayEl.textContent = text;
    return teacher.say(text, { lang: l, onEnd: opts.onEnd, onEngine: (e, cl) => { capTag.innerHTML = e === "captions" ? `<span class="tag cap">${t("cls.captions", { lang: t(`lang.${cl || l}`) })}</span>` : ""; } });
  }
  const listen = (ar) => teacher.say(ar, { lang: "ar" });

  // Explanation-language toggle (saved to the profile).
  const exl = root.querySelector("#exl");
  const markExl = () => exl.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.e === explainLang()));
  markExl();
  exl.querySelectorAll("button").forEach((b) => b.onclick = async () => {
    if (b.dataset.e === explainLang()) return;
    setExplainLang(b.dataset.e);
    const u = session.user; if (u) { u.explainLang = b.dataset.e; session.set(null, u); }
    markExl(); api("/me", { method: "PATCH", body: { explainLang: b.dataset.e } }).catch(() => {});
    state.aiText = null;
    if (lastStep && ["explain", "example", "ask", "recap"].includes(lastStep.action)) render(lastStep.action === "recap" ? recapStep() : buildStep());
  });

  /* ---------------- adaptive engine ---------------- */
  const state = { ci: 0, phase: "explain", explainIdx: 0, exIdx: 0, attempts: concepts.map(() => 0),
    firstTry: 0, wrong: 0, explainClicks: 0, conceptClicks: concepts.map(() => 0), profile: "steady", aiText: null, seen: [],
    greeted: false, recapped: null, bugCaught: false, order: null };
  const learner = topic.learner || { firstName: "", returning: false };
  const C = () => concepts[state.ci];

  function updateProfile() {
    const seen = state.firstTry + state.wrong;
    if (seen < 1) { state.profile = state.explainClicks >= 3 ? "support" : "steady"; return; }
    const per = (state.firstTry - state.wrong * 1.5 - state.explainClicks * 0.5) / Math.max(1, seen);
    state.profile = per >= 0.75 ? "fast" : per <= -0.25 ? "support" : "steady";
  }

  const P = (en, ur) => (explainLang() === "ur" ? ur : en);
  function buildStep() {
    const c = C();
    if (state.phase === "explain") {
      if (state.aiText) return { action: "explain", say: state.aiText, ai: true };
      let say;
      if (state.explainIdx === 0) {
        if (state.profile === "fast") say = P("You're moving fast, so here's the quick version. ", "آپ تیزی سے سیکھ رہے ہیں، تو مختصر بات۔ ") + X(c.alts[3]);
        else if (state.profile === "support") say = P("No rush — let's take this gently, step by step. ", "کوئی جلدی نہیں — آرام سے، قدم بہ قدم چلتے ہیں۔ ") + X(c.alts[1]);
        else say = X(c.alts[0]);
      } else say = X(c.alts[state.explainIdx % c.alts.length]);
      if (!state.greeted && state.ci === 0 && state.explainIdx === 0) {
        state.greeted = true;
        const name = learner.firstName;
        say = (learner.returning ? P(`Welcome back, ${name}! Today: ${X(topic.title, "en")}. `, `خوش آمدید ${name}! آج کا سبق: ${X(topic.title, "ur")}۔ `)
          : P(`Assalamu alaikum, ${name}! Let's begin: ${X(topic.title, "en")}. `, `السلام علیکم ${name}! آئیے شروع کرتے ہیں: ${X(topic.title, "ur")}۔ `)) + say;
      }
      return { action: "explain", say };
    }
    if (state.phase === "example") return { action: "example", say: X(c.exampleAlts[state.exIdx % c.exampleAlts.length]) };
    let say = X(c.q.prompt);
    if (state.profile === "support") say = P(`Quick hint — ${X(c.points[0], "en")}. Now: `, `ایک اشارہ — ${X(c.points[0], "ur")}۔ اب بتائیں: `) + say;
    return { action: "ask", say };
  }

  function submitAnswer(i) {
    const c = C();
    state.attempts[state.ci]++;
    const first = state.attempts[state.ci] === 1, correct = i === c.q.answer;
    if (first && correct) state.firstTry++;
    if (!correct) state.wrong++;
    updateProfile();
    if (correct) {
      let say = X(c.q.right);
      if (first && state.profile === "fast") say += " " + X(c.tip);
      else if (state.profile === "support") say += P(" You're getting the hang of it.", " آپ سمجھتے جا رہے ہیں۔");
      return { action: "feedback", correct: true, say, next: "advance" };
    }
    state.explainIdx = (state.explainIdx + 1) % c.alts.length;
    return { action: "feedback", correct: false, say: X(c.q.wrong) + P(" No problem — here's another way.", " کوئی بات نہیں — ایک اور طریقے سے دیکھتے ہیں۔"), next: "reteach" };
  }

  function afterFeedback(step) {
    state.aiText = null; state.order = null;
    if (step.next === "advance") {
      state.ci++;
      if (state.ci >= concepts.length) return { action: "board" };
      Object.assign(state, { phase: "explain", explainIdx: 0, exIdx: 0, seen: [] });
      return buildStep();
    }
    state.phase = "explain";
    return buildStep();
  }

  function advance() {
    state.aiText = null;
    if (state.phase === "explain") { state.phase = "example"; state.exIdx = 0; }
    else if (state.phase === "example") { state.phase = "ask"; state.order = null; }
    return buildStep();
  }

  async function explainDifferently() {
    const c = C();
    state.explainClicks++; state.conceptClicks[state.ci]++; updateProfile();
    if (state.phase === "example") { state.exIdx = (state.exIdx + 1) % c.exampleAlts.length; return render(buildStep()); }
    state.phase = "explain";
    if (state.explainIdx + 1 < c.alts.length && !state.aiText) { state.explainIdx++; return render(buildStep()); }
    sayEl.textContent = t("cls.thinking");
    try {
      const r = await api("/tutor/explain", { method: "POST", body: { slug, conceptId: c.id, profile: state.profile, lang: explainLang(), seen: [...c.alts.map((a) => X(a)), ...state.seen] } });
      if (destroyed) return;
      if (r.text) { state.aiText = r.text; state.seen.push(r.text); return render(buildStep()); }
    } catch { /* fall back to the written explanations */ }
    state.aiText = null; state.explainIdx = 0;
    render(buildStep());
  }

  /* ---------------- rendering ---------------- */
  function stepper() {
    root.querySelector("#stepper").innerHTML = concepts.map((c, i) => {
      const done = i < state.ci, active = i === state.ci;
      return `<div class="step ${active ? "active" : ""} ${done ? "done" : ""}"><span class="n">${done ? "✓" : i + 1}</span><span class="lbl">${esc(L(c.name))}</span></div>`;
    }).join("") + `<div class="step ${state.ci >= concepts.length ? "active" : ""}"><span class="n">✍</span><span class="lbl">${t("cls.board")}</span></div>`;
  }
  function pace() {
    paceEl.innerHTML = state.profile === "fast" ? `<span class="tag fast">${t("cls.fast")}</span>` : state.profile === "support" ? `<span class="tag support">${t("cls.support")}</span>` : "";
  }
  function fadeBoard(html) { boardEl.classList.remove("fade"); void boardEl.offsetWidth; boardEl.classList.add("fade"); boardEl.innerHTML = html; }
  const listenBtn = (ar) => `<button class="listen" data-listen="${esc(ar)}">🔊 ${t("cls.listen")}</button>`;
  const bindListen = () => { boardEl.querySelectorAll("[data-listen]").forEach((b) => b.onclick = () => listen(b.dataset.listen)); bindPronounce(boardEl); };

  function setBoard(step) {
    const c = C();
    if (step.action === "explain") fadeBoard(`<div class="eyebrow">${t("cls.keyIdea")}</div><h2>${esc(X(c.name))}</h2>
      <div class="bigar" lang="ar">${esc(c.ar)}</div><div class="translit">${esc(c.translit)}</div>
      <ul class="pts">${c.points.map((p) => `<li><span class="tick">✓</span><span>${esc(X(p))}</span></li>`).join("")}</ul>
      <div class="row" style="margin-top:auto;padding-top:10px">${listenBtn(c.ar.replace(/[·←→≠]/g, " "))}${c.ar.length <= 60 ? pronounceButton(c.ar.replace(/[·←→≠]/g, " ").replace(/\s+/g, " ").trim(), c.translit) : ""}</div>`);
    else if (step.action === "example") fadeBoard(`<div class="eyebrow">${t("cls.example")}</div><h2>${esc(X(c.name))}</h2>
      <div class="example"><div class="bigar" lang="ar">${esc(c.example.ar)}</div><div class="translit">${esc(c.example.translit)}</div><div class="mean">= ${esc(X(c.example.mean))}</div></div>
      <div class="row" style="margin-top:12px">${listenBtn(c.example.ar)}${pronounceButton(c.example.ar, c.example.translit)}</div>`);
    else if (step.action === "recap") fadeBoard(`<div class="eyebrow">${t("cls.recap")}</div><h2>${esc(X(step.recap.name))}</h2>
      <div class="bigar" lang="ar" style="font-size:40px">${esc(step.recap.ar || "")}</div>
      <ul class="pts"><li><span class="tick">✓</span><span>${esc(X(step.recap.point))}</span></li></ul>
      <p class="muted small" style="margin-top:14px">${t("cls.recapFrom", { topic: esc(X(step.recap.topicTitle)) })}</p>`);
    else if (step.action === "ask") { fadeBoard(`<div class="eyebrow">${t("cls.check")}</div><div class="big-q">${esc(X(c.q.prompt))}</div>`); teacher.glanceBoard(); }
    else if (step.action === "feedback") fadeBoard(`<div class="verdict ${step.correct ? "ok" : "no"}"><div class="mark">${step.correct ? "✓" : "✕"}</div><div><div class="eyebrow">${step.correct ? t("cls.correct") : t("cls.review")}</div><div class="big-q" style="font-size:18px">${esc(step.say)}</div></div></div>`);
    bindListen();
  }

  function gesture(step) {
    clearInterval(hcTimer);
    teacher.pen(false);
    teacher.point(step.action === "example" || step.action === "ask" || step.action === "recap");
    const c = C();
    if (step.action === "explain") {
      teacher.present(true);
      let i = 0;
      const show = () => { teacher.showCard(t("cls.keyIdea"), i++ % 2 === 0 ? `<span class="ar" lang="ar">${esc(c.ar.split(/[·←]/)[0].trim())}</span>` : `<span class="${explainLang()}">${esc(X(c.points[0]))}</span>`); };
      show(); hcTimer = setInterval(show, 3200); teacher.glanceHand();
    } else if (step.action === "example") {
      teacher.present(true); teacher.showCard(t("cls.example"), `<span class="ar" lang="ar">${esc(c.example.ar)}</span>`);
    } else { teacher.present(false); teacher.hideCard(); }
  }

  const tools = () => `<span class="tools"><button id="replay" title="${t("cls.replay")}">🔊 ${t("cls.replay")}</button><button id="mute" aria-label="Mute">${voicePrefs.get().muted ? "🔇" : "🔈"}</button></span>`;
  function bindTools(text, l) {
    root.querySelector("#replay").onclick = () => speak(text, { lang: l });
    const mt = root.querySelector("#mute");
    mt.onclick = () => { const m = !voicePrefs.get().muted; voicePrefs.set({ muted: m }); if (m) teacher.stop(); mt.textContent = m ? "🔇" : "🔈"; };
  }

  function render(step) {
    if (destroyed) return;
    lastStep = step;
    stepper(); pace();
    if (step.action === "board") return startBoard();
    setBoard(step); gesture(step);
    teacher.setMood(step.action === "recap" ? "happy" : step.action === "ask" ? "curious" : step.action === "feedback" ? (step.correct ? "happy" : "concern") : "neutral");
    if (step.action === "feedback" && step.correct) teacher.nod();
    speak(step.say);
    adapt.classList.toggle("show", (step.action === "explain" && (state.explainIdx > 0 || !!step.ai)) || (step.action === "example" && state.exIdx > 0));
    aiTag.innerHTML = step.ai ? `<span class="tag ai">${t("cls.ai")}</span>` : "";

    if (step.action === "recap") {
      controls.innerHTML = `<div class="row" style="margin-top:14px"><button class="primary" id="continue">${t("cls.recapGo")}</button>${tools()}</div>`;
      controls.querySelector("#continue").onclick = () => render(buildStep());
    } else if (step.action === "ask") {
      const c = C();
      state.order ||= shuffled(c.q.choices.map((_, i) => i));
      controls.innerHTML = `<div class="choices">${state.order.map((i) => `<button class="choice" data-i="${i}">${choiceHTML(c.q.choices[i])}</button>`).join("")}</div>
        <div class="row" style="margin-top:14px">${tools()}</div>`;
      controls.querySelectorAll(".choice").forEach((b) => b.onclick = () => {
        const i = +b.dataset.i;
        controls.querySelectorAll(".choice").forEach((x) => (x.disabled = true));
        b.classList.add(i === c.q.answer ? "correct" : "wrong");
        if (i !== c.q.answer) controls.querySelector(`.choice[data-i="${c.q.answer}"]`)?.classList.add("correct");
        later(() => render(submitAnswer(i)), 750);
      });
    } else if (step.action === "feedback") {
      controls.innerHTML = `<div class="row" style="margin-top:14px"><button class="primary" id="continue">${t("continue")} →</button>${tools()}</div>`;
      controls.querySelector("#continue").onclick = () => render(afterFeedback(step));
    } else {
      controls.innerHTML = `<div class="row" style="margin-top:14px"><button class="primary" id="continue">${step.action === "example" ? t("cls.got") : t("continue") + " →"}</button>
        <button class="ghost" id="confused">⟳ ${t("cls.differently")}</button>${tools()}</div>`;
      controls.querySelector("#continue").onclick = () => render(advance());
      controls.querySelector("#confused").onclick = explainDifferently;
    }
    bindTools(step.say);
  }

  /* ---------------- the writing board (takhti) ---------------- */
  function startBoard() {
    const my = ++wbTok;
    const B = topic.board, mk = B.mistake;
    clearInterval(hcTimer); adapt.classList.remove("show"); aiTag.innerHTML = "";
    teacher.present(false); teacher.hideCard(); teacher.setMood("neutral"); teacher.write(true);
    fadeBoard(`<div class="slate ${B.quran ? "quran" : ""}">
      <div class="slate-bar">✍️ ${esc(X(B.title))}<span class="live">● ${t("cls.writing")}</span></div>
      <div class="slate-body" id="sb"></div>
      <div class="slate-foot hidden" id="sf"></div></div>`);
    const sb = boardEl.querySelector("#sb"), sf = boardEl.querySelector("#sf");
    const segs = B.segments;
    // Which line each segment starts on, and the text/notes shown (the mistake segment is shown wrong at first).
    const lineOf = []; { let ln = 0; segs.forEach((s, i) => { if (i > 0 && s.ar.startsWith("\n")) ln++; lineOf.push(ln); }); }
    const nLines = lineOf[lineOf.length - 1] + 1;
    const shownAr = segs.map((s, i) => (i === mk.seg && mk.field !== "note" ? mk.wrong : s.ar));
    const shownNote = segs.map((s, i) => (i === mk.seg && mk.field === "note" ? mk.wrong : s.note));
    const typed = segs.map(() => "");
    const noteVis = segs.map(() => false);
    let activeLine = 0, bugLine = -1, caretOn = true;

    const noteText = (n) => (typeof n === "string" ? n : X(n));
    function draw() {
      let html = "";
      for (let ln = 0; ln < nLines; ln++) {
        const idx = segs.map((_, i) => i).filter((i) => lineOf[i] === ln);
        const text = idx.map((i) => typed[i].replace(/^\n/, "")).join("");
        if (!text && ln > activeLine) continue;
        const notes = idx.filter((i) => noteVis[i]).map((i) => noteText(shownNote[i])).filter(Boolean);
        const noteLang = idx.some((i) => typeof shownNote[i] === "object") ? explainLang() : "en";
        html += `<div class="wline${ln === activeLine ? " on" : ""}${ln === bugLine ? " bug" : ""}" data-ln="${ln}" lang="ar">${esc(text)}${caretOn && ln === activeLine ? '<span class="pen-caret"></span>' : ""}
          ${notes.length ? `<span class="note ${noteLang}" dir="${noteLang === "ur" ? "rtl" : "ltr"}">${esc(notes.join(" · "))}</span>` : ""}</div>`;
      }
      sb.innerHTML = html;
      sb.querySelector(`[data-ln="${activeLine}"]`)?.scrollIntoView({ block: "nearest" });
    }

    const write = (i, done, tok) => {
      const parts = clusters(shownAr[i]); let k = 0;
      const step = () => {
        if (tok !== wbTok) return;
        if (k >= parts.length) { noteVis[i] = true; draw(); return done(); }
        typed[i] += parts[k++]; if (/\S/.test(parts[k - 1])) penSound(); draw();
        later(step, 120 + Math.random() * 90);
      };
      step();
    };

    controls.innerHTML = `<div class="row" style="margin-top:14px"><button class="ghost" id="skip">${t("skip")} ⏭</button>${tools()}</div>`;
    bindTools(X(segs[0].say));
    controls.querySelector("#skip").onclick = () => { for (let i = 0; i < segs.length; i++) { typed[i] = shownAr[i]; noteVis[i] = true; } activeLine = nLines - 1; mistakeQuiz(); };

    let si = 0;
    const next = () => {
      if (my !== wbTok) return;
      if (si >= segs.length) return mistakeQuiz();
      activeLine = lineOf[si]; teacher.write(true);
      speak(X(segs[si].say));
      write(si++, () => later(next, 900), my);
    };

    /* ----- spot the mistake ----- */
    function optionHTML(i) {
      const ln = lineOf[i];
      const before = segs.map((_, k) => k).filter((k) => lineOf[k] === ln && k < i).map((k) => segs[k].ar.replace(/^\n/, "")).join("");
      const mine = shownAr[i].replace(/^\n/, "");
      const note = noteText(shownNote[i]);
      return `<span class="ar" lang="ar" style="font-size:26px"><span style="opacity:.45">${esc(before)}</span><b>${esc(mine)}</b></span>${note ? ` <span class="small">— ${esc(note)}</span>` : ""}`;
    }
    function mistakeQuiz() {
      if (my !== wbTok) return;
      caretOn = false; activeLine = -1; draw();
      teacher.write(false); teacher.pen(true); teacher.point(true); teacher.setMood("curious");
      const q = t("cls.mistakeQ");
      speak(P("Wait — before we read it… there's a mistake on the board. Can you spot it?", "رکیں — پڑھنے سے پہلے… تختی پر ایک غلطی ہے۔ کیا آپ پکڑ سکتے ہیں؟"));
      const options = shuffled([mk.seg, ...mk.decoys]);
      controls.innerHTML = `<div class="eyebrow" style="margin-top:14px">${t("cls.spot")}</div>
        <div class="choices" style="grid-template-columns:1fr">${options.map((i) => `<button class="choice" data-i="${i}" style="justify-content:flex-start;gap:12px">${t("cls.line", { n: lineOf[i] + 1 })}: ${optionHTML(i)}</button>`).join("")}</div>
        <div class="row" style="margin-top:12px"><button class="ghost" id="skip2">${t("skip")} ⏭</button>${tools()}</div>`;
      bindTools(q);
      controls.querySelector("#skip2").onclick = () => fix(false);
      controls.querySelectorAll(".choice").forEach((btn) => {
        btn.onmouseenter = btn.onfocus = () => { activeLine = lineOf[+btn.dataset.i]; draw(); };
        btn.onclick = () => {
          const right = +btn.dataset.i === mk.seg;
          state.bugCaught = right;
          controls.querySelectorAll(".choice").forEach((x) => { x.disabled = true; if (+x.dataset.i === mk.seg) x.classList.add("correct"); });
          if (!right) btn.classList.add("wrong");
          bugLine = lineOf[mk.seg]; activeLine = bugLine; draw();
          teacher.setMood(right ? "happy" : "concern"); if (right) teacher.nod();
          const why = X(mk.why);
          speak((right ? P("Great catch! ", "زبردست! ") : P(`Good try — the mistake is on line ${bugLine + 1}. `, `اچھی کوشش — غلطی سطر ${bugLine + 1} میں ہے۔ `)) + why);
          controls.querySelector(".row").innerHTML = `<button class="primary" id="fix">${t("cls.fix")}</button>${tools()}`;
          bindTools(why);
          controls.querySelector("#fix").onclick = () => fix(true);
        };
      });
    }

    function fix(animate) {
      const tok = ++wbTok;
      bugLine = lineOf[mk.seg]; activeLine = bugLine; caretOn = true; teacher.write(true); teacher.setMood("neutral");
      speak(P("Let me fix that.", "آئیے اسے درست کریں۔"));
      controls.innerHTML = `<div class="row" style="margin-top:14px"><span class="muted small">${t("cls.fixing")}</span>${tools()}</div>`;
      bindTools(t("cls.letsFix"));
      if (mk.field === "note") { later(() => { shownNote[mk.seg] = segs[mk.seg].note; bugLine = -1; draw(); later(readAll, 700); }, animate ? 700 : 0); return; }
      const right = segs[mk.seg].ar;
      const back = () => {
        if (tok !== wbTok) return;
        if (typed[mk.seg].length > 0 && !right.startsWith(typed[mk.seg])) { const c = clusters(typed[mk.seg]); c.pop(); typed[mk.seg] = c.join(""); penSound(); draw(); return later(back, animate ? 140 : 0); }
        const rest = clusters(right.slice(typed[mk.seg].length)); let k = 0;
        const fwd = () => { if (tok !== wbTok) return; if (k >= rest.length) { bugLine = -1; draw(); return later(readAll, 600); } typed[mk.seg] += rest[k++]; penSound(); draw(); later(fwd, animate ? 170 : 0); };
        fwd();
      };
      back();
    }

    // Read the finished board aloud, line by line, in an Arabic voice.
    function readAll() {
      const me = ++wbTok;
      caretOn = false; bugLine = -1; teacher.write(false); teacher.pen(false); teacher.point(true);
      for (let i = 0; i < segs.length; i++) { typed[i] = segs[i].ar; noteVis[i] = true; }
      shownNote.splice(0, shownNote.length, ...segs.map((s) => s.note));
      sf.classList.remove("hidden"); sf.innerHTML = `📖 ${esc(X(B.read))}`;
      controls.innerHTML = `<div class="row" style="margin-top:14px"><button class="primary hidden" id="finish">${t("cls.finish")}</button>${tools()}</div>`;
      bindTools(t("cls.readAll"));
      controls.querySelector("#finish").onclick = finishLesson;
      const lines = [...Array(nLines).keys()].map((ln) => segs.filter((_, i) => lineOf[i] === ln).map((s) => s.ar.replace(/^\n/, "")).join("").replace(/[—·]/g, " ").trim());
      speak(P("Now let's read the whole board together.", "اب پوری تختی مل کر پڑھتے ہیں۔"), { onEnd: () => later(() => line(0), 300) });
      const line = (ln) => {
        if (me !== wbTok) return;
        if (ln >= nLines) {
          activeLine = -1; draw();
          controls.querySelector("#finish").classList.remove("hidden");
          teacher.setMood("happy"); teacher.point(false); teacher.nod();
          return;
        }
        activeLine = ln; draw();
        const t0 = Date.now();
        teacher.say(lines[ln], { lang: "ar", onEnd: () => later(() => line(ln + 1), Math.max(250, 1100 - (Date.now() - t0))) });
      };
    }

    draw(); next();
  }

  async function finishLesson() {
    const btn = controls.querySelector("#finish");
    btn.disabled = true;
    const prevLevel = session.user?.level;
    try {
      const r = await api(`/lessons/${slug}/complete`, { method: "POST", body: {
        firstTry: state.firstTry, profile: state.profile, recapped: state.recapped, bugCaught: state.bugCaught,
        struggled: concepts.filter((c, i) => state.attempts[i] > 1 || state.conceptClicks[i] >= 2).map((c) => c.id),
      } });
      applyReward(r);
      teacher.setMood("happy");
      speak(P(`MashaAllah! You've mastered ${X(topic.title, "en")}. ${r.xpGained ? `That's ${r.xpGained} XP.` : ""} Now practise with the drills.`,
              `ماشاءاللہ! آپ نے ${X(topic.title, "ur")} مکمل کر لیا۔ ${r.xpGained ? `${r.xpGained} XP ملے۔` : ""} اب مشق کریں۔`));
      fadeBoard(`<div class="result-hero"><div class="big">🎉</div><h2>${t("cls.mastered", { topic: esc(L(topic.title)) })}</h2>
        <p class="muted">${t("cls.score", { score: r.masteryScore, first: state.firstTry, total: concepts.length })}${r.perfect ? " · " + t("cls.flawless") : ""}${r.bugBonus ? " · " + t("cls.caught", { xp: r.bugBonus }) : ""}</p>
        <div class="grid g3" style="margin-top:16px">
          <div class="stat"><div class="k">${t("cls.xpEarned")}</div><div class="v">+${r.xpGained}</div></div>
          <div class="stat"><div class="k">${t("level")}</div><div class="v">${r.level}</div></div>
          <div class="stat"><div class="k">${t("dash.streak")}</div><div class="v">🔥 ${r.streak.count}</div></div>
        </div></div>`);
      controls.innerHTML = `<p class="muted" style="margin:12px 0 0">${t("cls.nextUp")}</p><div class="row" style="margin-top:10px">
        <a class="btn primary" href="#/practice/${slug}">${t("cls.doDrills")}</a>
        ${slug.startsWith("letters-") ? `<a class="btn" href="#/trace">✍️ ${t("learn.trace")}</a>` : ""}
        ${topic.next ? `<a class="btn" href="#/lesson/${topic.next}">${t("cls.nextTopic")}</a>` : ""}
        <a class="btn ghost" href="#/dashboard">${t("cls.home")}</a></div>`;
      celebrate(r, prevLevel);
    } catch (err) {
      btn.disabled = false;
      toast(err.message, "bad");
    }
  }

  const chat = createChat({ slug, teacher, kind, getConceptId: () => C()?.id || null, getProfile: () => state.profile,
    greeting: t("chat.hello", { topic: L(topic.title) }) });

  function recapStep() {
    const r = topic.recap;
    return { action: "recap", recap: r, say: P(`Welcome back, ${learner.firstName}! Last time, "${X(r.name, "en")}" was a little tricky, so a quick reminder: ${X(r.point, "en")}. Ready? Let's begin ${X(topic.title, "en")}.`,
      `خوش آمدید ${learner.firstName}! پچھلی بار "${X(r.name, "ur")}" تھوڑا مشکل لگا تھا، تو ایک یاد دہانی: ${X(r.point, "ur")}۔ تیار؟ آئیے ${X(topic.title, "ur")} شروع کریں۔`) };
  }
  if (topic.recap) {
    state.recapped = `${topic.recap.slug}:${topic.recap.conceptId}`; state.greeted = true;
    render(recapStep());
  } else render(buildStep());

  return () => {
    destroyed = true; wbTok++;
    clearInterval(hcTimer); timers.forEach(clearTimeout);
    teacher.destroy(); chat.destroy();
  };
}
