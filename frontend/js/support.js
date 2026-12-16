// Registration & account support: Chatwoot live chat (when configured), a WhatsApp link, and a help form that
// reaches the team through the API → n8n → Chatwoot. Works for visitors who can't sign up yet.
import { api, session } from "./api.js";
import { DEMO } from "./config.js";
import { t, lang } from "./i18n.js";
import { esc, modal, toast } from "./ui.js";

let cfgPromise = null;
export function supportConfig() {
  cfgPromise ||= api("/support/config").catch(() => ({ chatwoot: { enabled: false }, whatsapp: { enabled: false }, helpForm: true }));
  return cfgPromise;
}

let cwLoading = null;
function loadChatwoot(cfg) {
  if (cwLoading) return cwLoading;
  cwLoading = new Promise((resolve) => {
    window.chatwootSettings = { position: lang() === "en" ? "right" : "left", type: "standard", locale: lang() === "ur" ? "ur" : lang(), launcherTitle: t("help.chat") };
    const s = document.createElement("script");
    s.src = `${cfg.chatwoot.baseUrl}/packs/js/sdk.js`; s.async = true; s.defer = true;
    s.onload = () => { try { window.chatwootSDK.run({ websiteToken: cfg.chatwoot.websiteToken, baseUrl: cfg.chatwoot.baseUrl }); } catch { /* blocked */ } };
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
    window.addEventListener("chatwoot:ready", async () => { await identify(); resolve(true); }, { once: true });
  });
  return cwLoading;
}

// Tell Chatwoot who is chatting (with the server's HMAC, when identity validation is on).
async function identify() {
  if (!window.$chatwoot || !session.token) return;
  try {
    const id = await api("/support/identity");
    window.$chatwoot.setUser(id.identifier, { name: id.name, email: id.email, phone_number: id.phone_number, ...(id.identifier_hash ? { identifier_hash: id.identifier_hash } : {}) });
    window.$chatwoot.setCustomAttributes(id.attributes || {});
  } catch { /* chat still works anonymously */ }
}

// Load the Chatwoot bubble on pages where students might need help (sign-up, login, profile).
export async function mountSupport() {
  if (DEMO) return;
  const cfg = await supportConfig();
  if (cfg.chatwoot?.enabled) loadChatwoot(cfg);
}
export function resetSupport() { try { window.$chatwoot?.reset(); } catch { /* not loaded */ } }

export async function openChat() {
  const cfg = await supportConfig();
  if (cfg.chatwoot?.enabled && !DEMO && (await loadChatwoot(cfg)) && window.$chatwoot) { window.$chatwoot.toggle("open"); return; }
  helpForm();
}

// "Trouble signing up?" line with whatever channels are switched on.
export async function helpLine(el) {
  const cfg = await supportConfig();
  el.innerHTML = `<span class="muted">${t("help.need")}</span>
    ${cfg.chatwoot?.enabled && !DEMO ? `<button type="button" class="btn" data-h="chat">💬 ${t("help.chat")}</button>` : ""}
    ${cfg.whatsapp?.enabled ? `<a class="btn wa" href="${esc(cfg.whatsapp.link)}" target="_blank" rel="noopener">🟢 ${t("help.wa")}</a>` : ""}
    <button type="button" class="btn" data-h="form">✉️ ${t("help.form")}</button>`;
  el.querySelector('[data-h="chat"]')?.addEventListener("click", openChat);
  el.querySelector('[data-h="form"]').addEventListener("click", () => helpForm());
}

export function helpForm(prefill = {}) {
  const close = modal(`<h2>${t("help.title")}</h2><p class="muted">${t("help.sub")}</p>
    <form id="helpf">
      <div class="field"><label for="hn">${t("auth.name")}</label><input id="hn" name="name" required minlength="2" maxlength="60" value="${esc(prefill.name || "")}"></div>
      <div class="field"><label for="hc">${t("help.contact")}</label><input id="hc" name="contact" required maxlength="120" dir="ltr" value="${esc(prefill.contact || "")}" placeholder="0300 1234567 / you@mail.com"></div>
      <div class="field"><label for="hm">${t("help.msg")}</label><textarea id="hm" name="message" required minlength="5" maxlength="1000" rows="4">${esc(prefill.message || "")}</textarea></div>
      <div class="error-box hidden" id="herr"></div>
      <div class="row"><button class="primary" type="submit">${t("send")}</button><button class="ghost" type="button" data-close>${t("close")}</button></div>
    </form>`, { form: true, button: false });
  const f = document.getElementById("helpf");
  f.onsubmit = async (e) => {
    e.preventDefault();
    const btn = f.querySelector("button[type=submit]"); btn.disabled = true;
    try {
      const r = await api("/support/registration", { method: "POST", body: { ...Object.fromEntries(new FormData(f)), lang: lang() } });
      close(); toast(r.whatsapp ? t("help.sentWa") : t("help.sent"), "good");
    } catch (err) {
      btn.disabled = false; const box = document.getElementById("herr"); box.textContent = err.message; box.classList.remove("hidden");
    }
  };
}
