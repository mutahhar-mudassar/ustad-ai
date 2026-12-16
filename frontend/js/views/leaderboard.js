import { api } from "../api.js";
import { esc, avatarHTML } from "../ui.js";
import { t } from "../i18n.js";

export async function render(root) {
  const lb = await api("/leaderboard");
  root.innerHTML = `<div class="wrap"><div class="page-head"><div><h1>🏆 ${t("lb.title")}</h1><p class="muted" style="margin:4px 0 0">${t("lb.sub")}</p></div><span class="pill">${t("lb.rank", { rank: lb.me.rank })}</span></div>
    <div class="card"><table class="lb">${lb.top.map((r) => `<tr class="${r.isMe ? "me" : ""}"><td class="rank">${r.rank <= 3 ? ["🥇", "🥈", "🥉"][r.rank - 1] : "#" + r.rank}</td>
      <td><div class="who">${avatarHTML(r)} ${esc(r.name)} ${r.isMe ? `<span class="muted small">${t("lb.you")}</span>` : ""}</div></td><td class="small muted">${t("lv")} ${r.level}</td><td style="text-align:end"><b>${r.xp}</b> XP</td></tr>`).join("")}</table></div></div>`;
}
