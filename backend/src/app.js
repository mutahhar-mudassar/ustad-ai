const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const config = require("./config");
const { store } = require("./store");
const { errorHandler } = require("./middleware");
const gemini = require("./services/gemini");
const mailer = require("./services/mailer");
const cloud = require("./services/cloudinary");
const events = require("./services/events");
const support = require("./routes/support");

function createApp() {
  const app = express();
  app.set("trust proxy", 1); // Render / Vercel sit behind a proxy

  // Chatwoot's widget loads a script and an iframe from your Chatwoot server and talks to it over HTTPS + WebSocket.
  const cw = config.chatwoot.baseUrl ? [config.chatwoot.baseUrl, config.chatwoot.baseUrl.replace(/^http/, "ws")] : [];
  app.use(helmet({
    contentSecurityPolicy: config.serveFrontend ? {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", ...cw.slice(0, 1)],
        workerSrc: ["'self'", "blob:"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", ...cw.slice(0, 1)],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "https://res.cloudinary.com", ...cw.slice(0, 1)],
        connectSrc: ["'self'", ...cw],
        frameSrc: [...cw.slice(0, 1)],
        mediaSrc: ["'self'", "data:", "blob:"],
      },
    } : false,
    crossOriginEmbedderPolicy: false,
  }));
  app.use(cors({ origin: config.clientOrigins, credentials: false }));
  // Small JSON bodies everywhere, except the pronunciation check, which carries a few seconds of audio.
  const smallJson = express.json({ limit: "100kb" }), audioJson = express.json({ limit: "700kb" });
  app.use((req, res, next) => (req.path === "/api/tutor/pronounce" ? audioJson : smallJson)(req, res, next));
  app.use((req, res, next) => { if (req.body === undefined) req.body = {}; next(); }); // Express 5 leaves it undefined

  app.get("/api/health", (req, res) => res.json({
    ok: true, store: store.kind,
    features: { ai: gemini.enabled(), voice: gemini.enabled(), pronounce: gemini.enabled(), email: mailer.enabled(), avatars: cloud.enabled(), automation: events.enabled() },
    voices: gemini.VOICES, teacherVoices: config.gemini.voices,
    support: support.publicSupportConfig(),
  }));

  app.use("/api/auth", require("./routes/auth").router);
  app.use("/api/lessons", require("./routes/lessons").router);
  app.use("/api/tutor", require("./routes/tutor"));
  app.use("/api/support", support.router);
  app.use("/api/bot", require("./routes/bot"));
  app.use("/api/certificates", require("./routes/certificates"));
  app.use("/api", require("./routes/practice"));
  app.use("/api", require("./routes/me"));
  app.use("/api", (req, res) => res.status(404).json({ error: "Not found." }));

  if (config.serveFrontend) {
    app.use(express.static(path.join(__dirname, "..", "..", "frontend")));
  }
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
