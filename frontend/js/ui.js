import { t, L } from "./i18n.js";

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function toast(text, kind = "") {
  let box = $(".toasts");
  if (!box) { box = document.createElement("div"); box.className = "toasts"; document.body.appendChild(box); }
  const t = document.createElement("div");
  t.className = `toast ${kind}`; t.textContent = text;
  box.appendChild(t);
  setTimeout(() => t.remove(), 3600);
}

export function modal(inner, { onClose, form = false, button = true } = {}) {
  const bg = document.createElement("div");
  bg.className = "modal-bg";
  bg.innerHTML = `<div class="modal${form ? " form" : ""}" role="dialog" aria-modal="true">${inner}${button ? `<div class="row" style="justify-content:center;margin-top:16px"><button class="primary" data-close>${t("awesome")}</button></div>` : ""}</div>`;
  const close = () => { bg.remove(); onClose?.(); };
  bg.addEventListener("click", (e) => { if (e.target === bg || e.target.closest("[data-close]")) close(); });
  document.body.appendChild(bg);
  return close;
}

export function confetti() {
  const box = document.createElement("div");
  box.className = "confetti";
  const colors = ["#0f6b5c", "#14826f", "#d9952a", "#e8b65a", "#b5647a", "#1e9e68"];
  for (let i = 0; i < 90; i++) {
    const p = document.createElement("i");
    p.style.left = `${Math.random() * 100}%`;
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = `${1.8 + Math.random() * 1.6}s`;
    p.style.animationDelay = `${Math.random() * 0.4}s`;
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 4200);
}

// Show XP, level-ups and new badges after any rewarded action.
export function celebrate(result, prevLevel) {
  if (!result) return;
  if (result.xpGained > 0) toast(`+${result.xpGained} XP`, "good");
  const levelUp = prevLevel && result.level > prevLevel;
  const badges = result.newBadges || [], certs = result.newCertificates || [];
  if (!levelUp && !badges.length && !certs.length) return;
  confetti();
  const parts = [];
  for (const c of certs) parts.push(`<div class="big">🎓</div><h2>${t("ce.newT")}</h2><p class="muted">${esc(L(c.unitTitle))}</p><a class="btn gold" href="#/certificate/${esc(c.code)}" data-close>${t("ce.open")}</a>`);
  if (levelUp) parts.push(`<div class="big">⭐</div><h2>${t("lvl.up", { n: result.level })}</h2><p class="muted">${t("lvl.sub")}</p>`);
  for (const b of badges) parts.push(`<div class="big">${b.icon}</div><h2>${esc(L(b.name))}</h2><p class="muted">${esc(L(b.description))}</p>`);
  modal(parts.join('<hr style="border:none;border-top:1px solid #e8dfcc;margin:14px 0">'));
}

// Dev-only links from the server point at APP_URL; keep them on whatever origin we're running on.
export function localLink(url) {
  try { const h = new URL(url).hash; return h || url; } catch { return url; }
}

export function initials(name) {
  return String(name || "?").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export function avatarHTML(user, cls = "") {
  return `<div class="avatar ${cls}">${user?.avatarUrl ? `<img src="${esc(user.avatarUrl)}" alt="">` : esc(initials(user?.name))}</div>`;
}

export function timeAgo(ts, lang = "en") {
  try {
    const rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
    const s = Math.round((ts - Date.now()) / 1000);
    if (Math.abs(s) < 60) return rtf.format(s, "second");
    if (Math.abs(s) < 3600) return rtf.format(Math.round(s / 60), "minute");
    if (Math.abs(s) < 86400) return rtf.format(Math.round(s / 3600), "hour");
    return rtf.format(Math.round(s / 86400), "day");
  } catch { return new Date(ts).toLocaleDateString(); }
}

// Shuffle a copy (Fisher–Yates); used so the right answer isn't always in the same place.
export function shuffled(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Strip harakat (and tatweel) — for comparing Arabic answers.
export const bare = (s) => String(s || "").normalize("NFC").replace(/[\u064B-\u0652\u0670\u0640]/g, "").trim();
