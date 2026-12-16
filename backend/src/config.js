const crypto = require("crypto");

const isProd = process.env.NODE_ENV === "production";

function list(value) {
  return (value || "").split(",").map((s) => s.trim()).filter(Boolean);
}

const config = {
  isProd,
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGODB_URI || "",
  dbName: process.env.MONGODB_DB || "ustad",
  jwtSecret: process.env.JWT_SECRET || (isProd ? "" : crypto.randomBytes(32).toString("hex")),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientOrigins: list(process.env.CLIENT_ORIGIN || "http://localhost:4000"),
  appUrl: process.env.APP_URL || list(process.env.CLIENT_ORIGIN)[0] || "http://localhost:4000",
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || "",
    model: process.env.GEMINI_MODEL || "gemini-flash-latest",
    ttsModel: process.env.GEMINI_TTS_MODEL || "gemini-3.1-flash-tts-preview",
    ttsVoice: process.env.GEMINI_TTS_VOICE || "Charon",
    voices: { ustad: process.env.GEMINI_VOICE_USTAD || "Charon", ustadha: process.env.GEMINI_VOICE_USTADHA || "Kore" },
    baseUrl: process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta",
  },
  brevo: {
    apiKey: process.env.BREVO_API_KEY || "",
    senderEmail: process.env.BREVO_SENDER_EMAIL || "",
    senderName: process.env.BREVO_SENDER_NAME || "Ustad AI",
  },
  // Sign-up help requests are emailed here (via Brevo) — handy with Chatwoot Cloud's free plan, or no Chatwoot at all.
  supportEmail: process.env.SUPPORT_EMAIL || "",
  cloudinaryUrl: process.env.CLOUDINARY_URL || "",
  adminKey: process.env.ADMIN_KEY || "",
  serveFrontend: process.env.SERVE_FRONTEND ? process.env.SERVE_FRONTEND === "1" : !isProd,
  dataFile: process.env.DATA_FILE || "",
  // n8n automation: the app POSTs events (user.registered, lesson.completed, ...) to this webhook.
  n8n: { webhookUrl: process.env.N8N_WEBHOOK_URL || "", secret: process.env.N8N_SECRET || "" },
  // Chatwoot live-chat widget (registration support). The HMAC token enables identity validation.
  chatwoot: {
    baseUrl: (process.env.CHATWOOT_BASE_URL || "").replace(/\/$/, ""),
    websiteToken: process.env.CHATWOOT_WEBSITE_TOKEN || "",
    hmacToken: process.env.CHATWOOT_HMAC_TOKEN || "",
  },
  // WhatsApp (via WAHA + n8n). BOT_KEY protects the endpoint n8n calls for incoming WhatsApp messages.
  whatsapp: { number: (process.env.WHATSAPP_NUMBER || "").replace(/\D/g, ""), botKey: process.env.BOT_KEY || "" },
};

if (isProd && !config.jwtSecret) {
  throw new Error("JWT_SECRET must be set in production.");
}

module.exports = config;
