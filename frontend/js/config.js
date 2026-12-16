// Where the API lives.
// - Local dev: the Express server also serves this frontend, so "" (same origin) works.
// - Vercel: vercel.json rewrites /api/* to your Render backend, so "" works there too.
// Only set this if you host the frontend somewhere without a rewrite, e.g. "https://ustad-api.onrender.com".
export const API_BASE = window.USTAD_API_BASE || "";

// Demo mode (demo.html): the API runs inside the browser and saves to localStorage — no server needed.
// Gemini, email, WhatsApp, Chatwoot and photo uploads are off in this mode.
export const DEMO = window.USTAD_DEMO === true;
