// "Ask Ustad" — a floating chat drawer backed by /api/tutor/chat (Gemini, Socratic). Answers in the explanation language.
import { api } from "./api.js";
import { esc, celebrate } from "./ui.js";
import { t, explainLang, teacherName } from "./i18n.js";

export function createChat({ slug, kind = "ustad", getConceptId = () => null, getProfile = () => "steady", teacher = null, greeting }) {
  const name = teacherName(kind);
  const fab = document.createElement("button");
  fab.className = "primary fab";
  fab.innerHTML = `💬 ${esc(t("chat.ask", { name }))}`;
  const drawer = document.createElement("div");
  drawer.className = "drawer"; drawer.setAttribute("role", "dialog"); drawer.setAttribute("aria-label", t("chat.ask", { name }));
  drawer.innerHTML = `<div class="drawer-h"><span style="font-size:22px">${kind === "ustadha" ? "🧕" : "👳"}</span><div><b>${esc(t("chat.ask", { name }))}</b></div><button aria-label="${t("close")}">✕</button></div>
    <div class="msgs" aria-live="polite"></div>
    <form class="chat-in"><input maxlength="500" placeholder="${esc(t("chat.placeholder"))}" autocomplete="off" dir="auto"><button class="primary" type="submit">${t("send")}</button></form>`;
  document.body.append(fab, drawer);

  const msgs = drawer.querySelector(".msgs"), form = drawer.querySelector("form"), input = form.querySelector("input");
  const history = [];
  const add = (role, text, extra = "") => {
    const m = document.createElement("div");
    m.className = `msg ${role === "user" ? "me" : "bot"}`; m.dir = "auto";
    m.innerHTML = esc(text) + extra;
    msgs.appendChild(m); msgs.scrollTop = msgs.scrollHeight;
    return m;
  };
  add("assistant", greeting);

  const open = (on) => { drawer.classList.toggle("open", on); fab.classList.toggle("hidden", on); if (on) input.focus(); };
  fab.onclick = () => open(true);
  drawer.querySelector(".drawer-h button").onclick = () => open(false);

  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    add("user", text);
    const typing = add("assistant", "…"); typing.classList.add("typing");
    try {
      const r = await api("/tutor/chat", { method: "POST", body: { slug, conceptId: getConceptId(), profile: getProfile(), message: text, history, lang: explainLang(), teacher: kind } });
      typing.remove();
      add("assistant", r.reply, r.source === "gemini" ? ' <span class="tag ai">✨ AI</span>' : "");
      history.push({ role: "user", text }, { role: "assistant", text: r.reply });
      teacher?.say(r.reply, { lang: explainLang() });
      if (r.newBadges?.length) celebrate({ newBadges: r.newBadges });
    } catch (err) {
      typing.remove();
      add("assistant", err.message);
    }
  };

  return { destroy() { fab.remove(); drawer.remove(); } };
}
