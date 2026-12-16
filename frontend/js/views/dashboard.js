// Home: greeting, continue card, placement + WhatsApp nudges, stats, XP chart, recent activity, badges.
import { api, session } from "../api.js";
import { esc, timeAgo, toast } from "../ui.js";
import { t, L, lang } from "../i18n.js";

function xpChart(days) {
  const W = 640, H = 150, pad = 18, max = Math.max(50, ...days.map((d) => d.xp));
  const bw = (W - pad * 2) / days.length;
  const bars = days.map((d, i) => {
    const h = Math.round((d.xp / max) * (H - 44));
    const x = pad + i * bw + 4, y = H - 24 - h;
    const label = new Date(d.date + "T00:00:00").toLocaleDateString(lang() === "en" ? "en" : lang(), { weekday: "narrow" });
    return `<rect x="${x}" y="${y}" width="${bw - 8}" height="${Math.max(h, 2)}" rx="6" fill="${d.xp ? "url(#xpg)" : "#efe8d8"}"><title>${d.date}: ${d.xp} XP</title></rect>
      ${d.xp ? `<text x="${x + (bw - 8) / 2}" y="${y - 5}" text-anchor="middle" font-size="10" fill="#5d6b7a">${d.xp}</text>` : ""}
      <text x="${x + (bw - 8) / 2}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#8a96a3">${label}</text>`;
  }).join("");
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${t("dash.xp14")}" style="direction:ltr">
    <defs><linearGradient id="xpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9952a"/><stop offset="1" stop-color="#14826f"/></linearGradient></defs>${bars}</svg>`;
}

export async function render(root) {
  const s = await api("/stats");
  session.set(null, s.user);
  window.dispatchEvent(new Event("ustad:user"));
  const u = s.user;
  const next = s.topics.find((x) => x.status === "available");
  const levelPct = Math.round(((u.xp - u.levelFloorXp) / (u.nextLevelXp - u.levelFloorXp)) * 100);
  const nextOrder = next ? s.topics.indexOf(next) + 1 : 0;

  root.innerHTML = `<div class="wrap">
    <div class="page-head"><div><h1>${t("dash.hi", { name: esc(u.name.split(" ")[0]) })}</h1><p class="muted" style="margin:4px 0 0">${t("dash.sub")}</p></div>
      <span class="pill">🔥 ${u.streak.count} · ${t("dash.streak")}</span></div>

    ${next ? `<div class="continue"><div class="em" lang="ar">${esc(next.emoji)}</div><div><div class="small muted">${t("dash.next", { n: nextOrder })}</div><h2>${esc(L(next.title))}</h2></div>
        <a class="btn" href="#/lesson/${next.slug}">${t("dash.continue")} →</a></div>`
      : `<div class="continue"><div class="em">🏆</div><div><h2>${t("dash.done")}</h2><div class="small muted">${t("dash.doneSub")}</div></div><a class="btn" href="#/review">${t("dash.review")} →</a></div>`}

    <div class="grid g2" style="margin-top:14px">
      ${!u.placement?.done && s.mastered === 0 ? `<div class="nudge"><span class="ico">🎯</span><div><b>${t("dash.placeT")}</b><div class="small muted">${t("dash.placeD")}</div></div><a class="btn gold" href="#/placement">${t("dash.placeB")}</a></div>` : ""}
      ${s.traced < 28 ? `<div class="nudge"><span class="ico">✍️</span><div><b>${t("dash.traceT")}</b><div class="small muted">${t("dash.traceD")} · ${t("tc.progress", { n: s.traced })}</div></div><a class="btn" href="#/trace">${t("dash.traceB")}</a></div>` : ""}
      ${s.certificates ? `<div class="nudge"><span class="ico">🎓</span><div><b>${t("ce.mine")}</b><div class="small muted">${t("ce.earned")}: ${s.certificates}</div></div><a class="btn gold" href="#/certificates">${t("ce.view")}</a></div>` : ""}
      ${!u.phone ? `<div class="nudge"><span class="ico">🟢</span><div><b>${t("dash.waT")}</b><div class="small muted">${t("dash.waD")}</div></div><a class="btn wa" href="#/profile">${t("dash.waB")}</a></div>` : ""}
    </div>

    <div class="grid g4" style="margin-top:14px">
      <div class="stat"><div class="k">${t("level")} ${u.level}</div><div class="v">${u.xp} XP</div><div class="bar" style="margin-top:8px"><i style="width:${levelPct}%"></i></div></div>
      <div class="stat"><div class="k">${t("dash.mastered")}</div><div class="v">${s.mastered} / ${s.topics.length}</div><div class="bar" style="margin-top:8px"><i style="width:${(s.mastered / s.topics.length) * 100}%"></i></div></div>
      <div class="stat"><div class="k">${t("dash.practice")}</div><div class="v">${s.exercisesPassed}</div></div>
      <div class="stat"><div class="k">${t("dash.cards")}</div><div class="v">${s.dueCards}</div>${s.dueCards ? `<a class="small" href="#/review">${t("dash.review")} →</a>` : ""}</div>
    </div>

    <div class="grid g2" style="margin-top:18px">
      <div class="card"><h2>${t("dash.xp14")}</h2>${xpChart(s.xpHistory)}</div>
      <div class="card"><h2>${t("dash.recent")}</h2>${s.recent.length ? `<ul class="activity">${s.recent.map((a) => `<li><span>${esc(L(a.reason))} <span class="muted small">· ${timeAgo(a.at, lang())}</span></span><span class="xpchip">+${a.xp}</span></li>`).join("")}</ul>` : `<p class="muted">${t("dash.none")}</p>`}</div>
    </div>

    <div class="card" style="margin-top:18px"><h2>${t("dash.badges")}</h2><div class="badges">${s.badges.map((b) => `<div class="badge ${b.earned ? "" : "locked"}"><div class="i">${b.icon}</div><b>${esc(L(b.name))}</b><span>${esc(L(b.description))}</span></div>`).join("")}</div></div>
  </div>`;
}
