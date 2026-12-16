// Placement test: the teacher asks one question per topic; "I don't know" is encouraged over guessing.
// The server checks the answers and marks known topics as tested out.
import { api, session, applyReward } from "../api.js";
import { esc, celebrate } from "../ui.js";
import { t, L, X, explainLang, teacherName } from "../i18n.js";
import { mountTeacher } from "../teacher.js";

const isAr = (s) => typeof s === "string" && /[؀-ۿ]/.test(s);

export async function render(root, { go }) {
  const data = await api("/lessons/placement/test");
  const kind = session.user?.teacher || "ustad";
  root.innerHTML = `<div class="wrap placement">
    <div class="page-head"><h1>🎯 ${t("pl.title")}</h1><a class="btn ghost" href="#/dashboard">${t("skip")}</a></div>
    <div class="class-grid"><div id="th"></div><div class="board" id="pb"></div></div>
  </div>`;
  const teacher = mountTeacher(root.querySelector("#th"), { kind, name: teacherName(kind), role: t("t.role") });
  const board = root.querySelector("#pb");
  const ex = explainLang();
  const say = (en, ur) => teacher.say(ex === "ur" ? ur : en, { lang: ex });
  const answers = [];

  function intro() {
    teacher.setMood("happy");
    say(`Assalamu alaikum! Let's find the right place for you to start. Answer what you know, and tap "I don't know" if you're not sure.`,
        `السلام علیکم! آئیے دیکھتے ہیں آپ کو کہاں سے شروع کرنا چاہیے۔ جو آتا ہے اس کا جواب دیں، اور یقین نہ ہو تو "معلوم نہیں" دبائیں۔`);
    board.innerHTML = `<div class="eyebrow">${t("pl.title")}</div><p style="font-size:17px">${t("pl.intro")}</p>
      ${data.done ? `<div class="info-box" style="margin-bottom:12px">${t("pl.done")}</div>` : ""}
      <div class="bigar" lang="ar">أ ب ت · بَ بِ بُ · السَّلَامُ</div>
      <div class="row" style="margin-top:auto"><button class="primary" id="go">${data.done ? t("pl.retake") : t("pl.start")}</button>
        <a class="btn" href="#/lesson/letters-1">${t("pl.fromStart")}</a></div>`;
    board.querySelector("#go").onclick = () => ask(0);
  }

  function ask(i) {
    const q = data.questions[i];
    teacher.setMood("curious"); teacher.point(true);
    const prompt = L(q.prompt);
    say(X(q.prompt) + (q.ar ? " " + q.ar : ""), X(q.prompt, "ur") + (q.ar ? " " + q.ar : ""));
    board.innerHTML = `<div class="pbar">${data.questions.map((_, k) => `<i class="${k < i ? "done" : k === i ? "now" : ""}"></i>`).join("")}</div>
      <div class="eyebrow">${t("dr.of", { i: i + 1, n: data.questions.length })} · ${esc(L(q.topic.title))}</div>
      <div class="big-q">${esc(prompt)}${q.ar ? `<span class="ar" lang="ar">${esc(q.ar)}</span>` : ""}</div>
      <div class="choices">${q.choices.map((c, k) => `<button class="choice" data-k="${k}">${isAr(c) ? `<span class="ar" lang="ar">${esc(c)}</span>` : esc(L(c))}</button>`).join("")}</div>
      <div class="row" style="margin-top:12px"><button class="choice idk" data-k="-1">🤷 ${t("pl.idk")}</button></div>`;
    board.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => {
      answers[i] = Number(b.dataset.k);
      // Once a learner doesn't know a topic, later questions can't move their start any further — finish early.
      if (answers[i] === -1 || i + 1 >= data.questions.length) { while (answers.length < data.questions.length) answers.push(-1); return submit(); }
      ask(i + 1);
    });
  }

  async function submit() {
    teacher.point(false);
    board.innerHTML = `<div class="spinner"></div>`;
    const prevLevel = session.user?.level;
    const r = await api("/lessons/placement/test", { method: "POST", body: { answers: answers.map((a) => (a === undefined ? -1 : a)) } });
    applyReward(r);
    const u = session.user; if (u) { u.placement = r.placement; session.set(null, u); }
    teacher.setMood("happy"); teacher.nod();
    const tested = r.placement.testedOut;
    const titleEn = r.start.title.en, titleUr = r.start.title.ur;
    say(tested ? `MashaAllah! You already know ${tested} topics. We'll start at topic ${r.start.order}: ${titleEn}.` : `Perfect — we'll start from the very first letter, step by step.`,
        tested ? `ماشاءاللہ! آپ ${tested} اسباق پہلے سے جانتے ہیں۔ ہم سبق ${r.start.order} سے شروع کریں گے: ${titleUr}۔` : `بہترین — ہم بالکل پہلے حرف سے، قدم بہ قدم شروع کریں گے۔`);
    board.innerHTML = `<div class="result-hero"><div class="big">🎯</div>
      <h2>${t("pl.result", { n: r.start.order, topic: esc(L(r.start.title)) })}</h2>
      <p class="muted">${tested ? t("pl.resultSub", { tested }) : t("pl.fromStart")}</p>
      <div class="row" style="justify-content:center;margin-top:16px"><a class="btn primary" href="#/lesson/${r.start.slug}">${t("pl.go")} →</a><a class="btn" href="#/learn">${t("nav.learn")}</a></div></div>`;
    celebrate(r, prevLevel);
  }

  intro();
  return () => teacher.destroy();
}
