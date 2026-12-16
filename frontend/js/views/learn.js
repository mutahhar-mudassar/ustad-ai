// The course map: Unit 1 (Quranic reading), then Unit 2 (short surahs + tajweed) and Unit 3 (Modern Standard Arabic),
// which both open after Al-Fatiha. Topics inside a unit are gated by mastery.
import { api } from "../api.js";
import { esc } from "../ui.js";
import { t, L } from "../i18n.js";

export async function render(root) {
  const topics = await api("/lessons");
  const card = (tp) => {
    const st = tp.placed ? "placed" : tp.status;
    return `<div class="topic ${tp.status}">
      <span class="status ${st}">${tp.status === "mastered" ? (tp.placed ? t("st.placed") : `${t("st.mastered")} · ${tp.masteryScore}%`) : t(`st.${tp.status}`)}</span>
      <div class="head"><div class="em" lang="ar">${esc(tp.emoji)}</div><div><div class="small muted">${t("learn.topic", { n: tp.order })}</div><h3>${esc(L(tp.title))}</h3></div></div>
      <div class="small muted">${esc(L(tp.summary))}</div>
      <div class="actions">${tp.status === "locked" ? "🔒" : `<a class="btn ${tp.status === "available" ? "primary" : ""}" href="#/lesson/${tp.slug}">${tp.status === "mastered" ? t("learn.again") : t("learn.go")}</a>
        ${tp.status === "mastered" ? `<a class="btn" href="#/practice/${tp.slug}">✍️ ${t("learn.practice")}${tp.exercisePassed ? " ✓" : ""}</a>` : ""}`}</div>
    </div>`;
  };
  const unit = (u, title, ar) => {
    const list = topics.filter((x) => x.unit === u);
    const closed = u !== "quran" && list.every((x) => x.status === "locked");
    return `<div class="unit-h"><h2>${t(title)}</h2><span class="ar">${ar}</span>${closed ? `<span class="tag">🔒 ${t("learn.unitLocked")}</span>` : ""}</div><div class="topics">${list.map(card).join("")}</div>`;
  };
  root.innerHTML = `<div class="wrap">
    <div class="page-head"><div><h1>${t("learn.title")}</h1><p class="muted" style="margin:4px 0 0">${t("learn.sub")} ${t("learn.both")}</p></div>
      <div class="row"><a class="btn" href="#/placement">🎯 ${t("pl.title")}</a><a class="btn" href="#/trace">✍️ ${t("learn.trace")}</a><a class="btn" href="#/certificates">🎓 ${t("learn.certs")}</a></div></div>
    ${unit("quran", "unit.quran", "قِرَاءَةُ الْقُرْآنِ")}
    ${unit("juz", "unit.juz", "قِصَارُ السُّوَرِ وَالتَّجْوِيدُ")}
    ${unit("msa", "unit.msa", "اَلْعَرَبِيَّةُ الْفُصْحَى")}
  </div>`;
}
