// Transactional email through Brevo's HTTP API. Without a key, emails are logged instead.
const config = require("../config");

const enabled = () => Boolean(config.brevo.apiKey && config.brevo.senderEmail);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Emails carry English and Urdu, so every student can read them whatever their app language.
function layout(title, body, cta, ur) {
  return `<div style="font-family:Segoe UI,Arial,sans-serif;max-width:520px;margin:auto;padding:24px;color:#1f2a37">
    <h2 style="color:#0f6b5c;margin:0 0 12px">${title}</h2>
    <p style="font-size:15px;line-height:1.6">${body}</p>
    ${ur ? `<p dir="rtl" lang="ur" style="font-size:16px;line-height:2;font-family:'Noto Nastaliq Urdu','Jameel Noori Nastaleeq',serif">${ur}</p>` : ""}
    ${cta ? `<p><a href="${cta.href}" style="display:inline-block;background:#0f6b5c;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:600">${cta.label}</a></p>` : ""}
    <p style="font-size:12px;color:#6b7a8c;margin-top:28px">Ustad AI · استاد AI · learn Arabic, Quran reading first</p></div>`;
}

async function send({ to, name, subject, html }) {
  if (!enabled()) {
    console.log(`[mail:dev] to=${to} subject="${subject}"`);
    return { sent: false };
  }
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": config.brevo.apiKey, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: config.brevo.senderEmail, name: config.brevo.senderName },
      to: [{ email: to, name: name || to }],
      subject,
      htmlContent: html,
    }),
  });
  if (!res.ok) {
    console.error("[mail] Brevo error", res.status, (await res.text().catch(() => "")).slice(0, 200));
    return { sent: false };
  }
  return { sent: true };
}

const link = (path) => `${config.appUrl.replace(/\/$/, "")}/#${path}`;

const templates = {
  certificate: (user, c) => ({
    subject: `🎓 Your certificate: ${c.unitTitle.en} · آپ کی سند`,
    html: layout(`MashaAllah, ${esc(user.name)}! 🎓`,
      `You completed <b>${esc(c.unitTitle.en)}</b> (${c.topics} topics, average mastery ${c.avgMastery}%). Your certificate is ready to download, print or share.<br>Certificate ID: <b style="letter-spacing:1px">${esc(c.code)}</b>`,
      { href: c.url, label: "View my certificate · سند دیکھیں" },
      `ماشاءاللہ! آپ نے <b>${esc(c.unitTitle.ur)}</b> مکمل کر لیا۔ آپ کی سند تیار ہے — ڈاؤن لوڈ کریں، پرنٹ کریں یا شیئر کریں۔`),
  }),
  supportRequest: (t) => ({
    subject: `Sign-up help: ${t.name}`,
    html: layout("New sign-up help request", `<b>${esc(t.name)}</b> · ${esc(t.email || (t.phone ? "+" + t.phone : ""))} · ${esc(t.lang)}<br><br>${esc(t.message).replace(/\n/g, "<br>")}<br><br><span style="color:#6b7a8c">Ticket ${esc(t.ticket)}</span>`,
      t.email ? { href: `mailto:${t.email}`, label: "Reply by email" } : t.phone ? { href: `https://wa.me/${t.phone}`, label: "Reply on WhatsApp" } : null),
  }),
  verify: (user, token) => ({
    subject: "Verify your Ustad AI email · ای میل کی تصدیق کریں",
    html: layout(`Assalamu alaikum, ${esc(user.name)}! 🌙`, "Your Arabic teacher is ready. Confirm your email to secure your account.",
      { href: link(`/verify?token=${token}`), label: "Verify my email · تصدیق کریں" }, "آپ کا عربی استاد تیار ہے۔ اپنا اکاؤنٹ محفوظ کرنے کے لیے ای میل کی تصدیق کریں۔"),
    url: link(`/verify?token=${token}`),
  }),
  reset: (user, token) => ({
    subject: "Reset your Ustad AI password · پاس ورڈ تبدیل کریں",
    html: layout("Reset your password", "Someone asked to reset your password. If it was you, use the button below — the link expires in one hour.",
      { href: link(`/reset?token=${token}`), label: "Choose a new password · نیا پاس ورڈ" }, "کسی نے آپ کا پاس ورڈ بدلنے کی درخواست کی ہے۔ اگر یہ آپ تھے تو نیچے بٹن دبائیں — لنک ایک گھنٹے میں ختم ہو جائے گا۔"),
    url: link(`/reset?token=${token}`),
  }),
  streak: (user) => ({
    subject: `🔥 Keep your ${user.streak.count}-day streak · اپنا اسٹریک بچائیں`,
    html: layout(`Don't lose your ${user.streak.count}-day streak!`, "A quick 5-minute lesson today keeps it going. A few flashcards are enough.",
      { href: link("/dashboard"), label: "Continue learning · جاری رکھیں" }, `آپ کا ${user.streak.count} دن کا اسٹریک خطرے میں ہے! آج پانچ منٹ کا سبق اسے بچا لے گا۔`),
  }),
};

module.exports = { send, enabled, templates };
