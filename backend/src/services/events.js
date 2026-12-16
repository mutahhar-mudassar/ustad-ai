// Sends app events to n8n (N8N_WEBHOOK_URL). n8n turns them into WhatsApp messages, Chatwoot contacts and more.
// Fire-and-forget: a slow or missing n8n never blocks or breaks a student's request.
const config = require("../config");

const recent = []; // last 25 events, for /api/admin/events (debugging the automation)

function enabled() { return !!config.n8n.webhookUrl; }

async function deliver(body) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    const res = await fetch(config.n8n.webhookUrl, {
      method: "POST", signal: ctrl.signal,
      headers: { "Content-Type": "application/json", ...(config.n8n.secret ? { "x-ustad-secret": config.n8n.secret } : {}) },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`n8n answered ${res.status}`);
    return true;
  } finally { clearTimeout(timer); }
}

// emit("user.registered", {...}) — returns a promise you may await (tests do), but callers normally don't.
function emit(event, data) {
  const body = { event, at: new Date().toISOString(), app: "ustad-ai", appUrl: config.appUrl, data };
  const entry = { event, at: body.at, delivered: null };
  recent.unshift(entry); recent.length = Math.min(recent.length, 25);
  if (!enabled()) { entry.delivered = "skipped (N8N_WEBHOOK_URL not set)"; return Promise.resolve(false); }
  return deliver(body)
    .then(() => { entry.delivered = "ok"; return true; })
    .catch((err) => { entry.delivered = `failed: ${err.message}`; console.error(`[events] ${event} → n8n failed:`, err.message); return false; });
}

// The minimal, non-sensitive view of a user that automations need.
function userData(u) {
  return { id: u._id, name: u.name, firstName: (u.name || "").split(" ")[0], email: u.email, phone: u.phone || null,
    chatId: u.phone ? `${u.phone}@c.us` : null, whatsappOptIn: !!u.whatsappOptIn, uiLang: u.uiLang || "en",
    explainLang: u.explainLang || "ur", teacher: u.teacher || "ustad" };
}

// A WhatsApp message n8n should deliver as-is through WAHA — only for students who opted in with a number.
function wa(u, text) {
  const d = u && u.chatId !== undefined ? u : userData(u || {});
  return d.whatsappOptIn && d.chatId && text ? { chatId: d.chatId, text } : null;
}

module.exports = { emit, enabled, userData, recent, wa };
