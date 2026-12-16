import { session, api } from "./api.js";
import { $, esc, avatarHTML, toast } from "./ui.js";
import { stopSpeaking } from "./teacher.js";
import { t, lang, setLang, applyDir, langSwitcher } from "./i18n.js";
import { resetSupport } from "./support.js";
import * as auth from "./views/auth.js";
import * as landing from "./views/landing.js";
import * as dashboard from "./views/dashboard.js";
import * as learn from "./views/learn.js";
import * as classroom from "./views/classroom.js";
import * as drills from "./views/drills.js";
import * as placement from "./views/placement.js";
import * as flashcards from "./views/flashcards.js";
import * as leaderboard from "./views/leaderboard.js";
import * as profile from "./views/profile.js";
import * as trace from "./views/trace.js";
import * as certificates from "./views/certificates.js";

const ROUTES = [
  { path: "", view: landing, guest: true },
  { path: "login", view: auth, mode: "login", guest: true },
  { path: "register", view: auth, mode: "register", guest: true },
  { path: "forgot", view: auth, mode: "forgot", guest: true },
  { path: "reset", view: auth, mode: "reset", open: true },
  { path: "verify", view: auth, mode: "verify", open: true },
  { path: "dashboard", view: dashboard, nav: "dashboard" },
  { path: "learn", view: learn, nav: "learn" },
  { path: "placement", view: placement, nav: "learn" },
  { path: "lesson", view: classroom, nav: "learn" },
  { path: "practice", view: drills, nav: "learn" },
  { path: "exercise", view: drills, nav: "learn" }, // old links
  { path: "review", view: flashcards, nav: "review" },
  { path: "leaderboard", view: leaderboard, nav: "leaderboard" },
  { path: "profile", view: profile, nav: "profile" },
  { path: "trace", view: trace, nav: "learn" },
  { path: "certificates", view: { render: certificates.renderList }, nav: "learn" },
  { path: "certificate", view: certificates, open: true }, // public: anyone with the link can verify it
];

const root = $("#view");
let cleanup = null;

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [pathPart, queryPart = ""] = raw.split("?");
  const [path = "", ...params] = pathPart.split("/").filter(Boolean);
  return { path, params, query: Object.fromEntries(new URLSearchParams(queryPart)) };
}

export function go(path) {
  if (location.hash === `#/${path}`) route(); else location.hash = `#/${path}`;
}

function bindLang(nav) {
  nav.querySelectorAll(".langsw button").forEach((b) => b.addEventListener("click", async () => {
    const l = b.dataset.l;
    if (l === lang()) return;
    setLang(l);
    if (session.token) {
      try { const u = await api("/me", { method: "PATCH", body: { uiLang: l } }); session.set(null, u); } catch (err) { toast(err.message, "bad"); }
    }
    applyDir(); route();
  }));
}

function renderNav(active) {
  const nav = $("#nav");
  const u = session.user;
  const brand = `<span class="logo" aria-hidden="true">ع</span><span class="bn">${t("brand")}</span>`;
  if (!session.token || !u) {
    nav.innerHTML = `<div class="nav-in"><a class="brand" href="#/">${brand}</a>
      <div class="nav-right">${langSwitcher()}<a class="btn ghost" href="#/login">${t("login")}</a><a class="btn primary" href="#/register">${t("start")}</a></div></div>`;
    return bindLang(nav);
  }
  const link = (id, label) => `<a href="#/${id === "review" ? "review" : id}" class="${active === id ? "active" : ""}">${label}</a>`;
  nav.innerHTML = `<div class="nav-in">
    <a class="brand" href="#/dashboard">${brand}</a>
    <nav class="nav-links" aria-label="Main">${link("dashboard", "🏠 " + t("nav.home"))}${link("learn", "📖 " + t("nav.learn"))}${link("review", "🧠 " + t("nav.practice"))}${link("leaderboard", "🏆 " + t("nav.ranks"))}</nav>
    <div class="nav-right">
      ${langSwitcher()}
      <span class="pill" title="${t("streak.title")}">🔥 ${u.streak?.count || 0}</span>
      <span class="pill xp" title="${t("xp.title")}">⭐ ${t("lv")} ${u.level || 1} · ${u.xp || 0} XP</span>
      <a href="#/profile" title="${esc(u.name)}">${avatarHTML(u)}</a>
    </div></div>`;
  bindLang(nav);
}

async function route() {
  const { path, params, query } = parseHash();
  const match = ROUTES.find((r) => r.path === path) || null;
  if (cleanup) { try { cleanup(); } catch { /* ignore */ } cleanup = null; }
  stopSpeaking();
  applyDir();

  if (!match) return go(session.token ? "dashboard" : "");
  if (match.guest && session.token) return go("dashboard");
  if (!match.guest && !match.open && !session.token) return go("login");

  renderNav(match.nav);
  document.body.dataset.route = path || "home";
  root.innerHTML = `<div class="spinner" role="status"></div>`;
  window.scrollTo(0, 0);
  try {
    cleanup = (await match.view.render(root, { params, query, mode: match.mode, go })) || null;
  } catch (err) {
    root.innerHTML = `<div class="wrap"><div class="card"><h2>${t("err.title")}</h2><p class="muted">${esc(err.message)}</p>
      <a class="btn primary" href="#/dashboard">${t("cls.home")}</a></div></div>`;
  }
}

window.addEventListener("hashchange", route);
window.addEventListener("ustad:logout", () => { resetSupport(); go("login"); });
window.addEventListener("ustad:user", () => renderNav(ROUTES.find((r) => r.path === parseHash().path)?.nav));

// Refresh the cached user once on load so XP / streak / settings are current.
if (session.token) api("/me").then((u) => { session.set(null, u); applyDir(); renderNav(ROUTES.find((r) => r.path === parseHash().path)?.nav); }).catch(() => {});
route();
