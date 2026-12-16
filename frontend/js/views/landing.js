// Landing page: both teachers greet the visitor; features, the learning path, and the call to action.
import { t } from "../i18n.js";
import { mountTeacher } from "../teacher.js";

export async function render(root) {
  root.innerHTML = `<div class="wrap">
    <section class="hero">
      <div>
        <div class="ar-hero" lang="ar">اِقْرَأْ بِاسْمِ رَبِّكَ</div>
        <h1>${t("land.h1a")} <span class="hl">${t("land.h1b")}</span> ${t("land.h1c")}</h1>
        <p>${t("land.p")}</p>
        <div class="row"><a class="btn primary" href="#/register">${t("land.cta")}</a><a class="btn" href="#/login">${t("land.have")}</a></div>
      </div>
      <div class="hero-art"><div id="h1"></div><div id="h2"></div></div>
    </section>
    <div class="path">${[1, 2, 3, 4].map((i) => `<div><b>${i}. ${t(`path${i}`)}</b>${t(`path${i}d`)}</div>`).join("")}</div>
    <section class="features">
      ${[["🧑‍🏫", 1], ["🇵🇰", 2], ["📖", 3], ["🎯", 4], ["🟢", 5], ["✍️", 6]].map(([ico, i]) => `<div class="feature"><span class="ico" aria-hidden="true">${ico}</span><b>${t(`f${i}`)}</b><span class="muted small">${t(`f${i}d`)}</span></div>`).join("")}
    </section>
  </div>`;
  const a = mountTeacher(root.querySelector("#h1"), { kind: "ustad", mini: true, name: t("t.ustad"), role: t("t.role") });
  const b = mountTeacher(root.querySelector("#h2"), { kind: "ustadha", mini: true, name: t("t.ustadha"), role: t("t.role") });
  a.setMood("happy"); b.setMood("happy");
  const timer = setInterval(() => { a.nod(); setTimeout(() => b.nod(), 900); }, 5200);
  return () => { clearInterval(timer); a.destroy(); b.destroy(); };
}
