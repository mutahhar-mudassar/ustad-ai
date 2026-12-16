// Spaced-repetition review: Arabic on the front (tap 🔊 to hear it), meaning on the back in the explanation language.
import { api, applyReward, session } from "../api.js";
import { esc, celebrate, toast } from "../ui.js";
import { t, L, X } from "../i18n.js";
import { speak } from "../teacher.js";
import { pronounceButton, bindPronounce } from "../pronounce.js";

export async function render(root) {
  const data = await api("/flashcards/due");
  let i = 0;
  root.innerHTML = `<div class="wrap"><div class="page-head"><div><h1>🧠 ${t("fc.title")}</h1><p class="muted" style="margin:4px 0 0">${t("fc.sub")}</p></div>
    <span class="pill" id="cnt"></span></div><div id="area"></div></div>`;
  const area = root.querySelector("#area"), cnt = root.querySelector("#cnt");
  function show() {
    cnt.textContent = t("fc.deck", { due: data.due.length - i, deck: data.deckSize });
    if (i >= data.due.length) {
      area.innerHTML = `<div class="card" style="text-align:center"><div style="font-size:52px">✨</div><h2>${t("fc.caught")}</h2><p class="muted">${t("fc.caughtSub")}</p><a class="btn primary" href="#/learn">${t("nav.learn")}</a></div>`;
      return;
    }
    const c = data.due[i];
    area.innerHTML = `<div class="flash" id="flash" tabindex="0" role="button" aria-label="${t("fc.tap")}"><div class="flash-in">
        <div class="face front"><span class="topic-label">${esc(L(c.topicTitle))}</span><div class="ar" lang="ar">${esc(c.front)}</div><div class="tr">${esc(c.sub || "")}</div>
          <div class="row" style="justify-content:center;margin-top:10px"><button class="listen" id="ls">🔊 ${t("cls.listen")}</button>${pronounceButton(c.front, c.sub || "")}</div><div class="small muted" style="margin-top:8px">${t("fc.tap")}</div></div>
        <div class="face back"><div dir="auto">${esc(X(c.back))}</div><div class="ar" lang="ar" style="font-size:28px;margin-top:8px;font-weight:400">${esc(c.front)}</div></div>
      </div></div>
      <div class="rate hidden" id="rate">${[["again", "<1m"], ["hard", "1d"], ["good", "3d+"], ["easy", "6d+"]].map(([r, d]) => `<button data-r="${r}">${t("fc." + r)}<small>${d}</small></button>`).join("")}</div>`;
    const flash = area.querySelector("#flash");
    const flip = () => { flash.classList.toggle("flipped"); area.querySelector("#rate").classList.remove("hidden"); };
    flash.onclick = (e) => { if (e.target.closest("#ls, [data-say]")) return; flip(); };
    flash.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } };
    area.querySelector("#ls").onclick = () => speak(c.front, {}, { lang: "ar" });
    bindPronounce(area);
    area.querySelectorAll("#rate button").forEach((b) => b.onclick = async () => {
      const prevLevel = session.user?.level;
      try { const r = await api(`/flashcards/${c.id}/review`, { method: "POST", body: { rating: b.dataset.r } }); applyReward(r); celebrate(r, prevLevel); i++; show(); }
      catch (e) { toast(e.message, "bad"); }
    });
  }
  show();
}
