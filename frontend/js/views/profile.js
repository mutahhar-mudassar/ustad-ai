// Profile & settings: name and photo, app language, explanation language, teacher, WhatsApp, voice, support, log out.
import { api, session } from "../api.js";
import { esc, toast, avatarHTML } from "../ui.js";
import { t, lang, setLang, setExplainLang, applyDir, teacherName } from "../i18n.js";
import { mountTeacher, voicePrefs, voicesFor, voiceFeatures, speak } from "../teacher.js";
import { helpLine, mountSupport, resetSupport } from "../support.js";

const SAMPLE = { en: "Assalamu alaikum! Let's read Arabic together.", ur: "السلام علیکم! آئیے مل کر عربی پڑھیں۔", ar: "السَّلَامُ عَلَيْكُمْ! هَيَّا نَقْرَأُ الْعَرَبِيَّةَ مَعًا." };

export async function render(root, { go }) {
  const u = await api("/me");
  session.set(null, u);
  const f = await voiceFeatures();
  const vp = voicePrefs.get();
  const seg = (name, opts, cur) => `<div class="seg" data-name="${name}">${opts.map(([v, label]) => `<button type="button" data-v="${v}" class="${v === cur ? "on" : ""}">${label}</button>`).join("")}</div>`;
  root.innerHTML = `<div class="wrap"><div class="page-head"><h1>${t("pr.title")}</h1><button class="btn" id="logout">${t("logout")}</button></div>
    <div class="grid g2">
      <div class="card">
        <div class="row" style="gap:16px">${avatarHTML(u, "lg")}<div><b style="font-size:18px">${esc(u.name)}</b><div class="small muted" dir="ltr">${esc(u.email)}</div>
          <label class="btn" style="margin-top:8px;min-height:38px;padding:6px 12px">📷 ${t("pr.photo")}<input type="file" id="photo" accept="image/png,image/jpeg,image/webp,image/gif" hidden></label></div></div>
        <form id="nf" class="row" style="margin-top:16px"><div class="field" style="flex:1;margin:0"><label for="nm">${t("pr.name")}</label><input id="nm" value="${esc(u.name)}" minlength="2" maxlength="60" required></div><button class="primary" style="align-self:flex-end">${t("save")}</button></form>
        <div class="field" style="margin-top:16px"><label>${t("pr.uiLang")}</label>${seg("uiLang", [["en", "English"], ["ur", "اردو"], ["ar", "العربية"]], u.uiLang)}</div>
        <div class="field"><label>${t("pr.explain")}</label>${seg("explainLang", [["ur", "اردو"], ["en", "English"]], u.explainLang)}</div>
        <div class="field"><label>${t("pr.teacher")}</label><div class="pickers"><button type="button" class="pick ${u.teacher === "ustad" ? "on" : ""}" data-t="ustad"><div class="pt"></div><b>${teacherName("ustad")}</b></button><button type="button" class="pick ${u.teacher === "ustadha" ? "on" : ""}" data-t="ustadha"><div class="pt"></div><b>${teacherName("ustadha")}</b></button></div></div>
      </div>
      <div class="grid">
        <div class="card"><h2>🟢 ${t("pr.wa")}</h2>
          <form id="wf"><div class="field"><label for="ph">${t("auth.phone")}</label><input id="ph" type="tel" inputmode="tel" value="${u.phone ? "+" + esc(u.phone) : ""}" placeholder="0300 1234567"><span class="hint">${t("auth.phoneHint")}</span></div>
            <label class="check"><input type="checkbox" id="wo" ${u.whatsappOptIn ? "checked" : ""}> <span>${t("pr.waOn")}</span></label>
            <button class="primary" style="margin-top:12px">${t("save")}</button></form></div>
        <div class="card"><h2>🔊 ${t("pr.voice")}</h2>
          ${f.features?.voice ? `<label class="check"><input type="checkbox" id="nat" ${vp.natural !== false ? "checked" : ""}> <span>${t("pr.natural")}</span></label>` : `<p class="small muted">${t("pr.naturalOff")}</p>`}
          <label class="check" style="margin-top:8px"><input type="checkbox" id="mut" ${vp.muted ? "checked" : ""}> <span>${t("pr.mute")}</span></label>
          <div class="field" style="margin-top:12px"><label for="rate">${t("pr.speed")}</label><input type="range" id="rate" min="0.7" max="1.3" step="0.05" value="${vp.rate || 0.95}"></div>
          <div id="vsel"></div>
        </div>
        <div class="card"><h2>🙋 ${t("pr.support")}</h2><p class="muted small" style="margin-top:0">${t("pr.supportSub")}</p><div class="help-line" id="help" style="border:none;margin:0;padding:0"></div></div>
      </div>
    </div></div>`;

  const save = async (patch) => {
    try { const nu = await api("/me", { method: "PATCH", body: patch }); session.set(null, nu); window.dispatchEvent(new Event("ustad:user")); toast(t("pr.saved"), "good"); return nu; }
    catch (e) { toast(e.message, "bad"); return null; }
  };
  root.querySelectorAll(".seg").forEach((s) => s.querySelectorAll("button").forEach((b) => b.onclick = async () => {
    const name = s.dataset.name, v = b.dataset.v;
    if (!(await save({ [name]: v }))) return;
    s.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    if (name === "uiLang") { setLang(v); applyDir(); go("profile"); }
    if (name === "explainLang") setExplainLang(v);
  }));
  const teachers = [...root.querySelectorAll(".pick")].map((p) => {
    const m = mountTeacher(p.querySelector(".pt"), { kind: p.dataset.t, mini: true });
    p.onclick = async () => { if (await save({ teacher: p.dataset.t })) { root.querySelectorAll(".pick").forEach((x) => x.classList.toggle("on", x === p)); m.nod(); } };
    return m;
  });
  root.querySelector("#nf").onsubmit = (e) => { e.preventDefault(); save({ name: root.querySelector("#nm").value }); };
  root.querySelector("#wf").onsubmit = (e) => { e.preventDefault(); const phone = root.querySelector("#ph").value.trim(); save({ phone, whatsappOptIn: root.querySelector("#wo").checked && !!phone }); };
  root.querySelector("#photo").onchange = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const form = new FormData(); form.append("avatar", file);
    try { const nu = await api("/me/avatar", { method: "POST", form }); session.set(null, nu); go("profile"); } catch (err) { toast(err.message, "bad"); }
  };
  root.querySelector("#logout").onclick = () => { session.clear(); resetSupport(); window.dispatchEvent(new Event("ustad:user")); go(""); };
  root.querySelector("#nat")?.addEventListener("change", (e) => voicePrefs.set({ natural: e.target.checked }));
  root.querySelector("#mut").onchange = (e) => voicePrefs.set({ muted: e.target.checked });
  root.querySelector("#rate").onchange = (e) => voicePrefs.set({ rate: Number(e.target.value) });

  // One voice picker per language, or a note that captions will be used instead.
  const vsel = root.querySelector("#vsel");
  const drawVoices = () => {
    vsel.innerHTML = ["ur", "ar", "en"].map((l) => {
      const list = voicesFor(l), cur = voicePrefs.get().voices?.[l] || "";
      return `<div class="field"><label>${t("pr.devVoice", { lang: t(`lang.${l}`) })}</label>${list.length
        ? `<div class="row" style="flex-wrap:nowrap"><select data-l="${l}">${list.map((v) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === cur ? "selected" : ""}>${esc(v.name)} (${esc(v.lang)})</option>`).join("")}</select><button type="button" data-test="${l}" style="white-space:nowrap">${t("pr.test")}</button></div>`
        : `<span class="hint">${t("pr.noVoice", { lang: t(`lang.${l}`) })}</span>`}</div>`;
    }).join("");
    vsel.querySelectorAll("select").forEach((s) => s.onchange = () => voicePrefs.set({ voices: { ...voicePrefs.get().voices, [s.dataset.l]: s.value } }));
    vsel.querySelectorAll("[data-test]").forEach((b) => b.onclick = () => speak(SAMPLE[b.dataset.test], {}, { lang: b.dataset.test }));
  };
  drawVoices();
  if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = drawVoices;
  helpLine(root.querySelector("#help")); mountSupport();
  return () => { teachers.forEach((m) => m.destroy()); if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = null; };
}
