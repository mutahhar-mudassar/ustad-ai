// Log in, sign up (teacher, explanation language, WhatsApp), forgot / reset password, email verification.
// Every auth screen has a help line: Chatwoot live chat, WhatsApp, or a message form.
import { api, session } from "../api.js";
import { DEMO } from "../config.js";
import { esc, toast, localLink } from "../ui.js";
import { t, lang, explainLang, setExplainLang, applyDir } from "../i18n.js";
import { mountTeacher } from "../teacher.js";
import { helpLine, mountSupport, helpForm } from "../support.js";

export async function render(root, { mode, query, go }) {
  if (mode === "verify") return verify(root, query);
  const titles = { login: [t("auth.welcome"), t("auth.loginSub")], register: [t("auth.createTitle"), t("auth.createSub")], forgot: [t("auth.forgotTitle"), t("auth.forgotSub")], reset: [t("auth.setPw"), ""] };
  const [h, sub] = titles[mode];
  const field = (name, label, type = "text", extra = "", hint = "") => `<div class="field"><label for="f-${name}">${label}</label><input id="f-${name}" name="${name}" type="${type}" ${extra}>${hint ? `<span class="hint">${hint}</span>` : ""}</div>`;
  let body = "";
  if (mode === "login") body = field("email", t("auth.email"), "email", 'required autocomplete="email"') + field("password", t("auth.password"), "password", 'required autocomplete="current-password"');
  if (mode === "register") body = field("name", t("auth.name"), "text", 'required minlength="2" maxlength="60" autocomplete="name"')
    + field("email", t("auth.email"), "email", 'required autocomplete="email"')
    + field("password", t("auth.password"), "password", 'required minlength="8" autocomplete="new-password"', t("auth.pwHint"))
    + `<div class="field"><label>${t("auth.teacher")}</label><div class="pickers"><button type="button" class="pick on" data-t="ustad"><div class="pt"></div><b>${t("t.ustad")}</b></button><button type="button" class="pick" data-t="ustadha"><div class="pt"></div><b>${t("t.ustadha")}</b></button></div></div>`
    + `<div class="field"><label>${t("auth.explain")}</label><div class="seg" id="exl"><button type="button" data-e="ur" class="${explainLang() === "ur" ? "on" : ""}">${t("lang.ur")}</button><button type="button" data-e="en" class="${explainLang() === "en" ? "on" : ""}">${t("lang.en")}</button></div></div>`
    + field("phone", t("auth.phone"), "tel", 'inputmode="tel" autocomplete="tel" placeholder="0300 1234567"', t("auth.phoneHint"))
    + `<label class="check"><input type="checkbox" name="whatsappOptIn" id="optin"> <span>${t("auth.optin")}</span></label><div style="height:14px"></div>`;
  if (mode === "forgot") body = field("email", t("auth.email"), "email", 'required autocomplete="email"');
  if (mode === "reset") body = field("password", t("auth.newPw"), "password", 'required minlength="8" autocomplete="new-password"', t("auth.pwHint"));
  const submitLabel = { login: t("login"), register: t("auth.create"), forgot: t("auth.sendLink"), reset: t("auth.setPw") }[mode];
  const links = { login: `<a href="#/forgot">${t("auth.forgot")}</a> · ${t("auth.noAccount")} <a href="#/register">${t("auth.create")}</a>`, register: `${t("auth.haveAccount")} <a href="#/login">${t("login")}</a>`, forgot: `<a href="#/login">${t("back")}</a>`, reset: "" }[mode];

  root.innerHTML = `<div class="wrap"><div class="card auth">
    <h1>${h}</h1>${sub ? `<p class="muted" style="margin-top:0">${sub}</p>` : ""}
    <div class="error-box hidden" id="err"></div><div class="ok-box hidden" id="ok"></div>
    <form id="f" novalidate>${body}<button class="primary" type="submit" style="width:100%">${submitLabel}</button></form>
    <p class="small muted" style="text-align:center">${links}</p>
    <div class="help-line" id="help"></div>
  </div></div>`;
  helpLine(root.querySelector("#help")); mountSupport();

  const teachers = [];
  let teacher = "ustad", explain = explainLang();
  if (mode === "register") {
    root.querySelectorAll(".pick").forEach((p) => {
      teachers.push(mountTeacher(p.querySelector(".pt"), { kind: p.dataset.t, mini: true }));
      p.onclick = () => { teacher = p.dataset.t; root.querySelectorAll(".pick").forEach((x) => x.classList.toggle("on", x === p)); teachers.find((x) => x.kind === teacher)?.nod(); };
    });
    root.querySelectorAll("#exl button").forEach((b) => b.onclick = () => { explain = b.dataset.e; setExplainLang(explain); root.querySelectorAll("#exl button").forEach((x) => x.classList.toggle("on", x === b)); });
    const phone = root.querySelector("#f-phone"), optin = root.querySelector("#optin");
    phone.addEventListener("input", () => { if (phone.value.replace(/\D/g, "").length >= 10 && !optin.dataset.touched) optin.checked = true; });
    optin.addEventListener("change", () => { optin.dataset.touched = "1"; });
  }

  const err = root.querySelector("#err"), ok = root.querySelector("#ok"), form = root.querySelector("#f");
  form.onsubmit = async (e) => {
    e.preventDefault();
    err.classList.add("hidden"); ok.classList.add("hidden");
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    const btn = form.querySelector("button[type=submit]"); btn.disabled = true;
    try {
      if (mode === "login") {
        const r = await api("/auth/login", { method: "POST", body: { email: data.email, password: data.password } });
        session.set(r.token, r.user); applyDir(); go("dashboard");
      } else if (mode === "register") {
        const r = await api("/auth/register", { method: "POST", body: { name: data.name, email: data.email, password: data.password, phone: data.phone || undefined, whatsappOptIn: !!data.whatsappOptIn && !!data.phone, uiLang: lang(), explainLang: explain, teacher } });
        session.set(r.token, r.user);
        toast(DEMO ? t("auth.welcomeDemo") : t("auth.welcomeToast"), "good");
        if (r.devLink) console.info("Verify link:", r.devLink);
        go("placement");
      } else if (mode === "forgot") {
        const r = await api("/auth/forgot", { method: "POST", body: { email: data.email } });
        ok.innerHTML = esc(r.message) + (r.devLink ? `<br><a href="${esc(localLink(r.devLink))}">${t("auth.devLink")}</a>` : ""); ok.classList.remove("hidden"); btn.disabled = false;
      } else if (mode === "reset") {
        await api("/auth/reset", { method: "POST", body: { token: query.token, password: data.password } });
        session.clear(); toast(t("auth.pwChanged"), "good"); go("login");
      }
    } catch (ex) {
      btn.disabled = false;
      err.textContent = ex.message; err.classList.remove("hidden");
      // A failed sign-up is exactly when students need help: offer it with their details filled in.
      if (mode === "register" && ex.status !== 400) {
        const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.style.marginTop = "8px"; b.textContent = "✉️ " + t("help.form");
        b.onclick = () => helpForm({ name: data.name, contact: data.phone || data.email, message: ex.message });
        err.appendChild(document.createElement("br")); err.appendChild(b);
      }
    }
  };
  return () => teachers.forEach((x) => x.destroy());
}

async function verify(root, query) {
  root.innerHTML = `<div class="wrap"><div class="card auth"><h1>${t("auth.verifying")}</h1></div></div>`;
  try {
    await api(`/auth/verify/${encodeURIComponent(query.token || "")}`);
    root.querySelector("h1").textContent = t("auth.verified");
    if (session.user) { const u = session.user; u.emailVerified = true; session.set(null, u); }
    root.querySelector(".card").insertAdjacentHTML("beforeend", `<a class="btn primary" href="#/${session.token ? "dashboard" : "login"}">${t("continue")}</a>`);
  } catch (e) {
    root.querySelector("h1").textContent = e.message;
  }
}
